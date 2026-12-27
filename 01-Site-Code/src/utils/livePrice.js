import { useEffect, useRef, useSyncExternalStore } from 'react'
import { fetchStoreOptions, productJsUrl } from './storeVariants'

// Live prices: on the shopping bag, wishlist, recently viewed and shared-piece pages, the shopper's browser asks
// the store for a piece's price when it comes into view. No cookies, no referrer, nothing sent to us or saved.
//
// Shopify stores answer at /products/<handle>.json with every option's price AND its currency. The currency is
// the point: a store may answer in the visitor's own money, so we ask for the listing's home country and ignore
// any answer that isn't in the listing's currency. (/products/<handle>.js has stock but doesn't say the currency.)
// Checked 2026-12-26: all 67 Shopify stores in the feed answer in dollars with ?country=US.
// When a store doesn't answer, the card keeps the dated catalog price.
const FRESH_FOR = 10 * 60 * 1000
const MAX_AT_ONCE = 4
const COUNTRY = { USD: 'US', GBP: 'GB' }

const currencyOf = (product) => product.currency || 'USD'
const keyOf = (product) => `${currencyOf(product)} ${product?.productUrl}`

function priceUrl(product) {
  const country = COUNTRY[currencyOf(product)]
  const stockUrl = country && product.productUrl ? productJsUrl(product.productUrl) : null
  return stockUrl ? stockUrl.replace(/\.js$/, `.json?country=${country}`) : null
}

// Turns the store's answer into { price, byOption, soldOut }, or null when it can't be trusted. `stock` is what
// fetchStoreOptions gives (or null). Like the catalog, the price is the lowest one among options in stock.
export function readAnswer(data, currency, stock) {
  const options = (data?.product?.variants || [])
    .map((option) => ({ id: String(option.id), price: Number(option.price), currency: option.price_currency }))
    .filter((option) => option.price > 0)
  if (!options.length || options.some((option) => option.currency !== currency)) return null
  const inStock = new Set((stock?.variants || []).filter((option) => option.available).map((option) => option.id))
  const buyable = options.filter((option) => inStock.has(option.id))
  return {
    price: Math.min(...(buyable.length ? buyable : options).map((option) => option.price)),
    byOption: Object.fromEntries(options.map((option) => [option.id, option.price])),
    soldOut: Boolean(stock) && !stock.available,
  }
}

let answers = new Map()
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const save = (key, answer) => {
  answers = new Map(answers).set(key, answer)
  listeners.forEach((listener) => listener())
}

// A few requests at a time, so a long wishlist doesn't flood anyone.
const asking = new Set()
const waiting = []
let running = 0
function runNext() {
  while (running < MAX_AT_ONCE && waiting.length) {
    running += 1
    waiting.shift()().finally(() => { running -= 1; runNext() })
  }
}

async function ask(product, url) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 8000)
  try {
    const [data, stock] = await Promise.all([
      fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal, headers: { Accept: 'application/json' } }).then((response) => (response.ok ? response.json() : null)),
      fetchStoreOptions(product.productUrl),
    ])
    return readAnswer(data, currencyOf(product), stock)
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

function checkPrice(product) {
  const url = priceUrl(product)
  const key = keyOf(product)
  if (!url || asking.has(key) || Date.now() - (answers.get(key)?.at || 0) < FRESH_FOR) return
  asking.add(key)
  waiting.push(async () => {
    const answer = await ask(product, url)
    asking.delete(key)
    // A failed check never replaces an earlier good answer, but isn't repeated straight away either.
    save(key, answer ? { ...answer, at: Date.now() } : { ...answers.get(key), at: answers.get(key)?.price ? answers.get(key).at : Date.now() })
  })
  runNext()
}

const good = (answer) => (answer?.price ? answer : null)

// For one card: put `ref` on the card; the price is checked once the card is on (or nearly on) screen.
export function useLivePrice(product, enabled) {
  const ref = useRef(null)
  useEffect(() => {
    if (!enabled || !priceUrl(product)) return undefined
    if (!ref.current || typeof IntersectionObserver === 'undefined') { checkPrice(product); return undefined }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      checkPrice(product)
    }, { rootMargin: '200px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [enabled, product.productUrl]) // eslint-disable-line react-hooks/exhaustive-deps
  const answer = useSyncExternalStore(subscribe, () => (enabled ? answers.get(keyOf(product)) : undefined))
  return { ref, live: good(answer) }
}

// For totals: returns a function giving a piece's live answer, if there is one. `ask` lists pieces to check now.
export function useLivePrices(ask = []) {
  const urls = ask.map((product) => product.productUrl).join(' ')
  useEffect(() => { ask.forEach(checkPrice) }, [urls]) // eslint-disable-line react-hooks/exhaustive-deps
  const current = useSyncExternalStore(subscribe, () => answers)
  return (product) => good(current.get(keyOf(product)))
}

export const checkedAt = (live) => `checked ${new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(live.at))}`
