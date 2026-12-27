// Safety check for a refreshed public/catalog-extra.json, run by the weekly refresh before anything is saved.
// Stops (exit code 1) when the new file looks wrong, so the site keeps the last good list.
//
//   node work/check-catalog.mjs OLD.json NEW.json
import fs from 'node:fs'

const [oldFile, newFile] = process.argv.slice(2)
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
const before = read(oldFile)
const after = read(newFile)
const problems = []

const byStore = (data) => {
  const result = new Map()
  for (const row of data.rows) {
    const store = data.vendors[row[0]]
    if (!result.has(store)) result.set(store, new Map())
    result.get(store).set(`${row[4]}|${data.colors[row[5]]}`, row[3])
  }
  return result
}
const oldStores = byStore(before)
const newStores = byStore(after)

if (after.v !== before.v) problems.push(`the file format changed from ${before.v} to ${after.v}`)
if (after.rows.length < before.rows.length * 0.8) problems.push(`only ${after.rows.length} items, down from ${before.rows.length}`)
const badPrices = after.rows.filter((row) => !(row[3] > 0)).length
if (badPrices) problems.push(`${badPrices} items have no valid price`)

const missing = [...oldStores.keys()].filter((store) => !newStores.has(store))
if (missing.length > 8) problems.push(`${missing.length} stores disappeared`)

// One store's prices jumping is usually a sale starting or ending, so it is only reported. Several stores jumping
// together usually means they answered in another currency.
const jumped = []
for (const [store, items] of newStores) {
  const old = oldStores.get(store)
  if (!old) continue
  const ratios = [...items].filter(([key]) => old.get(key) > 0).map(([key, price]) => price / old.get(key)).sort((a, b) => a - b)
  const middle = ratios[Math.floor(ratios.length / 2)]
  if (ratios.length >= 10 && (middle > 1.25 || middle < 0.4)) jumped.push(`${store} (${middle.toFixed(2)} times)`)
}
if (jumped.length >= 4) problems.push(`prices jumped at ${jumped.length} stores at once: ${jumped.join(', ')}`)

console.log(`Items: ${before.rows.length} (${before.checkedOn}) -> ${after.rows.length} (${after.checkedOn}). Stores: ${oldStores.size} -> ${newStores.size}.`)
if (missing.length) console.log(`Stores with no items this time: ${missing.join(', ')}`)
if (jumped.length) console.log(`Stores whose usual price changed a lot: ${jumped.join(', ')}`)
if (problems.length) {
  console.error(`Not saving this refresh:\n - ${problems.join('\n - ')}`)
  process.exit(1)
}
console.log('The refreshed list looks fine.')
