// Stores that make clothes only for one size range, by what they cut for. Their names rarely say "plus" or "big"
// (everything there is), so the store itself is what tells us. Used by the body type pages, the filters and the search.
const STORE_CUTS = {
  BloomChic: 'plus', 'Ashley Stewart': 'plus', Kiyonna: 'plus', 'SWAK Designs': 'plus', 'See Rose Go': 'plus', 'Superfit Hero': 'plus',
  'Westport Big & Tall': 'plus', 'American Tall': 'tall',
}
export const storeCut = (vendor) => STORE_CUTS[vendor] || ''

// Universal Standard sells every size from 00 to 40 and lists US dress sizes, never waists, even for jeans.
const DRESS_SIZED = new Set(['Universal Standard'])
export const comesInPlus = (product) => DRESS_SIZED.has(product.vendor) && (product.availablePantsSizes || []).some((size) => Number(size) >= 18)
