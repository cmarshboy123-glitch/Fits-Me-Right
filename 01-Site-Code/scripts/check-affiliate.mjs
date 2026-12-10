// npm run check:affiliate
// 1. Lists the stores in the product feed by number of items, so you know which affiliate programs to
//    apply to first, and marks the ones that already have a rule in src/utils/affiliate.js.
// 2. For every rule, builds the tracking link for a real item from that store and checks it looks right,
//    so you can compare it with a link made by the network's own link builder and click it before going live.
// It reads files only; it sends nothing anywhere.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const top = Number(process.argv.find((arg) => arg.startsWith('--top='))?.slice(6)) || 30

// Load affiliate.js the way the site does (it uses extension-less imports, which plain Node can't follow).
const vite = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
let affiliate
try {
  affiliate = await vite.ssrLoadModule('/src/utils/affiliate.js')
} finally {
  await vite.close()
}
const { affiliateRules } = affiliate

// The feed keeps each store's product address prefix in `stores` and each item as a row whose first
// value is the store's position in that list and whose last value is the item's handle.
const feed = JSON.parse(await readFile(path.join(root, 'public', 'catalog-extra.json'), 'utf8'))
const storeNames = Object.keys(feed.stores)
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' } }
const stores = storeNames.map((name) => ({ name, prefix: feed.stores[name], host: hostOf(feed.stores[name]), count: 0, sample: '' }))
for (const row of feed.rows) {
  const store = stores[row[0]]
  if (!store) continue
  store.count += 1
  const handle = row[row.length - 1]
  if (!store.sample && typeof handle === 'string' && handle) store.sample = `${store.prefix}${handle}`
}
const ruleForHost = (host) => affiliateRules.find((rule) => rule.hosts.some((name) => host === name || host.endsWith(`.${name}`)))

console.log(`\nStores in the product feed (checked ${feed.checkedOn}), most items first:\n`)
const ranked = [...stores].sort((a, b) => b.count - a.count)
ranked.slice(0, top).forEach((store, index) => {
  const rule = ruleForHost(store.host)
  console.log(`${String(index + 1).padStart(3)}. ${store.name.padEnd(28)} ${String(store.count).padStart(5)} items  ${store.host.padEnd(30)} ${rule ? `ON (${rule.network || 'rule'})` : ''}`)
})
if (ranked.length > top) console.log(`     …and ${ranked.length - top} more (use --top=${ranked.length} to see all). Hand-checked pieces and API stores are not counted here.`)

console.log(`\nAffiliate rules: ${affiliateRules.length}${affiliateRules.length ? '' : ' (none yet, so the site earns nothing and says so)'}\n`)
let problems = 0
for (const rule of affiliateRules) {
  const label = `${rule.store || rule.hosts.join(', ')}${rule.network ? ` (${rule.network})` : ''}`
  const issues = []
  if (!Array.isArray(rule.hosts) || !rule.hosts.length) issues.push('no hosts listed')
  if (typeof rule.wrap !== 'function') issues.push('no wrap() link builder')
  const store = stores.find((entry) => rule.hosts?.some((name) => entry.host === name || entry.host.endsWith(`.${name}`)))
  if (!store) issues.push(`none of ${JSON.stringify(rule.hosts)} matches a store in the feed (typo, or a store with no feed items)`)
  const sample = store?.sample || `https://${rule.hosts?.[0]}/products/example`
  let tracked = ''
  if (typeof rule.wrap === 'function') {
    try {
      tracked = rule.wrap(sample)
      const link = new URL(tracked)
      if (tracked === sample) issues.push('the tracking link is the same as the store link')
      if (!tracked.includes(sample) && !tracked.includes(encodeURIComponent(sample))) issues.push('the store address is not inside the tracking link, so the shopper may land on the home page')
      if (/YOUR_|0000000/.test(tracked)) issues.push('still has placeholder ids')
      if (link.protocol !== 'https:') issues.push('not https')
    } catch (error) {
      issues.push(`wrap() failed: ${error.message}`)
    }
  }
  problems += issues.length
  console.log(`${issues.length ? '✗' : '✓'} ${label}`)
  console.log(`    store link:    ${sample}`)
  if (tracked) console.log(`    tracking link: ${tracked}`)
  issues.forEach((issue) => console.log(`    problem: ${issue}`))
}
if (affiliateRules.length) {
  console.log(problems ? `\n${problems} problem(s) to fix before publishing.` : '\nAll rules look well formed. Still click one tracking link per network and check it lands on the right item.')
  console.log('Remember: set LEGAL_UPDATED in src/data/legalPages.js and read /privacy, /disclosures and the cookie settings once more.')
}
process.exitCode = problems ? 1 : 0
