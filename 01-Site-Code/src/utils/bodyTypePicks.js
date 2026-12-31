import { fitGuide } from '../data/fitGuide'
import { categoryLabel, SHOP_CATEGORIES } from '../data/navigation'
import { api } from '../services/authService'
import { formatPrice } from './currency'
import { garmentMatch, garmentWanted } from './garment'
import { searchCatalog } from './searchIntent'
import { sizeMatches } from './sizes'

// "Shop by body type". The clothes on offer are fixed: the Fit Guide's own list for the chosen body type, or one of the
// shop's categories. This file finds real pieces for each from the catalogue. The AI, when switched on, only chooses
// among those pieces by number (see 03-Server-Code/src/lib/bodyPicks.js), so nothing outside our stores can appear.

// The only body types that store listings name themselves.
// "Big Kids", "tall boots" and a "Thermal Plus" fabric are not sizes, so the words around them count.
const TALL = /\btall\b(?!.*\b(?:boots?|socks?|shaft|totes?|order)\b)/i
const PLUS = /\bplus[- ]sizes?\b|\bplus$|\bcurve (?:fit|love)\b|\bcurve$|\b[1-4]x$/i
export const BODY_SIGNALS = { Petite: /\bpetites?\b/i, Tall: TALL, Plus: PLUS, 'Big & Tall': TALL }

// Whether a listing's words include every word of a search ("pencil skirt"), ignoring plurals and hyphens.
export const shapeWords = (term) => term.toLowerCase().replace(/-/g, ' ').replace(/\bsize \S+/g, '').split(/\s+/).filter(Boolean).map((word) => word.replace(/s$/, ''))
export function saysAll(text, words) {
  const said = ` ${(text || '').toLowerCase().replace(/[^a-z0-9]/g, ' ').split(/\s+/).map((word) => word.replace(/s$/, '')).join(' ')} `
  return words.every((word) => said.includes(` ${word} `))
}

// Jewelry has no body-type advice in the Fit Guide, and no store lists sets for men, so neither is offered here.
export const bodyCategories = (gender) => SHOP_CATEGORIES[gender].filter((category) => category !== 'Jewelry' && !(gender === 'Men' && category === 'Sets'))
export const guideFor = (gender, type) => fitGuide[gender]?.find((entry) => entry.type === type)

// The Fit Guide's list as this page uses it. Its "Slim shirts" link searches every shirt, and hardly any listing says
// whether a shirt is slim, so here it is called what it is, and T-shirts, polos and overshirts are left out.
// Its pinstripe tip is about suits, shirts and trousers, so caps and shorts are left out of that one.
const NOT_SHIRTS = /\bt-?shirts?\b|\btees?\b|\bpolos?\b|overshirt|sweatshirt|jersey/i
export const ideasFor = (guide) => guide.shop.map(([label, search]) => {
  if (label === 'Slim shirts') return { label: 'Shirts', search, skip: (product) => NOT_SHIRTS.test(product.name) }
  if (label === 'Pinstripe pieces') return { label, search, skip: (product) => ['Accessories', 'Shorts', 'Shoes', 'Intimates', 'Knitwear'].includes(product.category) || /\bshorts?\b(?! sleeve)/i.test(product.name) }
  return { label, search }
})

const PICKS = 4
const SHORTLIST = 16

// Cuts made for a different height or size range ("Petite", "Tall", "Plus") are left out.
const cutFor = { petite: BODY_SIGNALS.Petite, tall: TALL, plus: PLUS }
const ownCuts = { Petite: ['petite'], Tall: ['tall'], Plus: ['plus'], 'Big & Tall': ['tall', 'plus'], Short: ['petite'] }
export const wrongCut = (name, type) => Object.entries(cutFor).some(([cut, pattern]) => pattern.test(name) && !(ownCuts[type] || []).includes(cut))

// Whether a piece is the shape a Fit Guide search asks for: its name has every word, and it is that garment
// ("Wrap Dress Sandal" is not a wrap dress).
export function suitsIdea(product, search) {
  const wanted = garmentWanted(search)
  return saysAll(product.name, shapeWords(search)) && (!wanted || wanted.whole || garmentMatch(product, wanted.type) > 0)
}

// Only results that match the whole search. When the search had to be loosened, that is nobody's idea of a match here.
export function strictSearch(products, words) {
  const found = searchCatalog(products, words)
  if (found.relaxed || found.partial) return []
  return found.exactCount ? found.results.slice(0, found.exactCount) : found.results
}

// A short, varied list: the closest matches first, then one piece per store in turn, and one color of each style.
// Closest means the listing itself uses the words ("shorts with belt" isn't a belt) and is filed with most of the others.
export function shortlist(products, { search, type, taken }) {
  const words = shapeWords(search)
  const named = new Set(products.filter((product) => saysAll(`${product.name.split(/ with /i)[0]} ${product.color || ''}`, words)))
  // Counted by store, so one store's forty pinstripe caps don't decide what a pinstripe piece is.
  const stores = {}
  ;(named.size ? named : products).forEach((product) => { (stores[product.category] ||= new Set()).add(product.vendor) })
  const usual = Object.keys(stores).sort((a, b) => stores[b].size - stores[a].size)[0]
  const cut = BODY_SIGNALS[type]
  const rank = (product) => (named.has(product) ? 0 : 4) + (product.category === usual ? 0 : 2) + (cut?.test(product.name) ? 0 : 1)

  // Looser matches only fill in when there are too few close ones.
  const closeEnough = named.size >= PICKS ? products.filter((product) => named.has(product)) : products

  const styles = new Set()
  const ranks = Array.from({ length: 8 }, () => new Map())
  for (const product of closeEnough) {
    const style = `${product.vendor}|${product.name.toLowerCase().split(/ [-–|/~]+ /)[0]}`
    if (taken.has(product.id) || styles.has(style)) continue
    styles.add(style)
    const byStore = ranks[rank(product)]
    byStore.set(product.vendor, [...(byStore.get(product.vendor) || []), product])
  }
  const list = []
  for (const byStore of ranks) {
    for (let turn = 0; list.length < SHORTLIST; turn += 1) {
      const round = [...byStore.values()].map((items) => items[turn]).filter(Boolean)
      if (!round.length) break
      list.push(...round)
    }
  }
  return list.slice(0, SHORTLIST)
}

// catalog must be the site's real listings (getRealProducts). Returns [{ label, search, products }].
export function shortlistsFor(catalog, { gender, type, category = '', priceTier = '', size = '' }) {
  const guide = guideFor(gender, type)
  if (!guide) return []
  const suits = (product) => product.gender === gender && !wrongCut(product.name, type) && (!priceTier || product.priceTier === priceTier) && sizeMatches(product, size)
  const own = catalog.filter(suits)
  const ideas = ideasFor(guide).map(({ label, search, skip }) => ({ label, search, found: strictSearch(own, search).filter((product) => !skip?.(product)) }))
  const taken = new Set()
  const groups = category
    ? (() => {
        const inCategory = strictSearch(own, category).filter((product) => product.category === category)
        const ids = new Set(inCategory.map((product) => product.id))
        // The Fit Guide's own suggestions first, then the rest of the category.
        const suggested = ideas.flatMap(({ found }) => found.filter((product) => ids.has(product.id)))
        return [{ label: categoryLabel(category), found: [...suggested, ...inCategory] }]
      })()
    : ideas
  return groups.map(({ label, search, found }) => {
    const products = shortlist(found, { search: search || '', type, taken })
    products.forEach((product) => taken.add(product.id))
    return { label, search, products }
  }).filter((group) => group.products.length)
}

// Our own matching: the first pieces of each list. Used while the AI is switched off, busy or unreachable.
export const matchedPicks = (groups) => groups.map(({ products, ...group }) => ({ ...group, picks: products.slice(0, PICKS).map((product) => ({ product, why: '' })) }))

// Asks our server to have the AI choose. Only numbers come back; each is looked up in the lists we already hold.
export async function aiPicks(groups, { gender, type }) {
  const guide = guideFor(gender, type)
  const { picks } = await api('/api/body-picks', {
    method: 'POST',
    body: {
      gender,
      bodyType: type,
      suggested: guide.lookFor,
      cautioned: guide.goEasy,
      groups: groups.map(({ label, products }) => ({ label, pieces: products.map((product) => ({ name: product.name.slice(0, 140), store: product.vendor, category: product.category, color: product.color || '', price: formatPrice(product) })) })),
    },
  })
  return applyPicks(groups, picks, guide)
}

export function applyPicks(groups, picks, guide) {
  let number = 0
  const byNumber = new Map(groups.flatMap((group, index) => group.products.map((product) => { number += 1; return [number, { product, index }] })))
  const chosen = groups.map(({ products, ...group }) => ({ ...group, picks: [] })) // eslint-disable-line no-unused-vars
  for (const { piece, why } of Array.isArray(picks) ? picks : []) {
    const match = byNumber.get(piece)
    if (!match) continue
    byNumber.delete(piece)
    chosen[match.index].picks.push({ product: match.product, why: guide.lookFor[why - 1] || '' })
  }
  const filled = chosen.filter((group) => group.picks.length)
  if (!filled.length) throw new Error('No picks')
  return filled
}
