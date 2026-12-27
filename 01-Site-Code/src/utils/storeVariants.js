// Live sizes for pieces in the Bag. Most stores in the catalogue run on Shopify, which publishes each item's
// options at /products/<handle>.js: every size (and colour) with its id and whether it is in stock right now.
// The shopper's browser asks the store directly, with no cookies and no referrer, only while the Bag page is
// open. We never see or keep the answer on a server. With a variant id per piece, a Shopify store's
// "cart permalink" (/cart/<id>:<qty>,<id>:<qty>) opens its checkout with those pieces and sizes already in.
// Prices in that answer are left alone: they can be in a currency the store picks for the visitor and don't say
// which. Live prices come from a different address that does say (see livePrice.js).
// Checked from a browser on 2026-12-02: about 60 of the 75 stores with /products/ links answer; the rest
// (for example Reformation, UNIQLO, Nanushka) block it, and their pieces keep the type-your-size box.

const cache = new Map()
// Sites that refuse a browser's request for this (checked 2026-12-02), so the Bag doesn't ask them and fill the
// console with errors. Their pieces keep the type-your-size box.
const NO_LIVE_SIZES = new Set(['www.thereformation.com', 'thereformation.com', 'www.uniqlo.com', 'www.nanushka.com', 'nanushka.com', 'www.dior.com', 'us.louisvuitton.com', 'www.depop.com', 'johnnie-o.com', 'www.johnnie-o.com'])

// The store's item handle, from links like https://store.com/products/handle or /collections/x/products/handle.
export function productJsUrl(productUrl) {
  try {
    const url = new URL(productUrl)
    const match = url.pathname.match(/\/products\/([^/?#]+)/)
    return match && !NO_LIVE_SIZES.has(url.hostname) ? `${url.origin}/products/${match[1]}.js` : null
  } catch {
    return null
  }
}

// Resolves to { variants: [{ id, title, available }], available } or null when the store doesn't answer.
export function fetchStoreOptions(productUrl) {
  const endpoint = productJsUrl(productUrl)
  if (!endpoint) return Promise.resolve(null)
  if (cache.has(endpoint)) return cache.get(endpoint)
  const controller = typeof AbortController === 'function' ? new AbortController() : null
  const timer = controller ? window.setTimeout(() => controller.abort(), 8000) : 0
  const request = fetch(endpoint, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller?.signal, headers: { Accept: 'application/json' } })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      if (!data || !Array.isArray(data.variants) || !data.variants.length) return null
      const variants = data.variants
        .filter((variant) => variant && Number.isFinite(Number(variant.id)))
        .map((variant) => ({ id: String(variant.id), title: String(variant.title || variant.public_title || 'One option').slice(0, 80), available: variant.available !== false }))
      return variants.length ? { variants, available: variants.some((variant) => variant.available) } : null
    })
    .catch(() => null)
    .finally(() => window.clearTimeout(timer))
  cache.set(endpoint, request)
  // A failed answer isn't kept, so opening the Bag again tries once more; a good one is kept for ten minutes.
  request.then((result) => { if (!result) cache.delete(endpoint); else window.setTimeout(() => cache.delete(endpoint), 10 * 60 * 1000) })
  return request
}

// Shopify calls the only option of a one-size item "Default Title"; shoppers should never see that.
export const optionLabel = (title) => (/^default title$/i.test(title) ? 'One size' : title)

// The checkout link with every piece and size filled in, or null unless every line has a chosen variant.
export function prefilledCheckoutUrl(productUrl, lines) {
  try {
    const { origin } = new URL(productUrl)
    if (!lines.length || lines.some((line) => !line.variantId)) return null
    return `${origin}/cart/${lines.map((line) => `${encodeURIComponent(line.variantId)}:${Math.max(1, Number(line.qty) || 1)}`).join(',')}`
  } catch {
    return null
  }
}
