import { fitGuide } from '../data/fitGuide'
import { categoryLabel, SHOP_CATEGORIES } from '../data/navigation'
import { api } from '../services/authService'
import { formatPrice } from './currency'
import { garmentMatch, garmentWanted } from './garment'
import { searchCatalog } from './searchIntent'
import { sizeKey, sizeMatches } from './sizes'
import { comesInPlus, storeCut } from './storeCuts'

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
// "Blazers" means a jacket to tailor, not a fur, a puffer or a dinner jacket. The Plus list is the same four garments in
// larger sizes; the size is checked on each listing (comesInSize), so it isn't part of the search here.
const NOT_BLAZERS = /\bfaux fur\b|\bpuffer\b|\bchore\b|\btuxedo\b/i
export const ideasFor = (guide) => guide.shop.map(([label, search]) => {
  if (/ in size /i.test(label)) return ideaFor(label.replace(/ in size .*/i, ''), search.replace(/ size \S+/i, ''))
  return ideaFor(label, search)
})
function ideaFor(label, search) {
  if (/blazers/i.test(label)) return { label, search, skip: (product) => NOT_BLAZERS.test(product.name) }
  if (label === 'Slim shirts') return { label: 'Shirts', search, skip: (product) => NOT_SHIRTS.test(product.name) }
  if (label === 'Pinstripe pieces') return { label, search, skip: (product) => ['Accessories', 'Shorts', 'Shoes', 'Intimates', 'Knitwear'].includes(product.category) || /\bshorts?\b(?! sleeve)/i.test(product.name) }
  return { label, search }
}

const PICKS = 4
const SHORTLIST = 16

// Cuts made for a different height or size range ("Petite", "Tall", "Plus") are left out, whether the name says so or
// the store makes nothing else.
const cutFor = { petite: BODY_SIGNALS.Petite, tall: TALL, plus: PLUS }
const ownCuts = { Petite: ['petite'], Tall: ['tall'], Plus: ['plus'], 'Big & Tall': ['tall', 'plus'], Short: ['petite'] }
export const wrongCut = (name, type, vendor = '') => Object.entries(cutFor).some(([cut, pattern]) => (pattern.test(name) || storeCut(vendor) === cut) && !(ownCuts[type] || []).includes(cut))

// Whether a listing comes in larger sizes: 2XL and up, a dress size of 18 and up, or a waist of 34 (women) or 40 (men)
// and up. Dress sizes, waists and European sizes share numbers, so a waist only counts beside other waist sizes.
const WAIST_CATEGORIES = ['Pants', 'Jeans', 'Shorts', 'Swimwear', 'Activewear', 'Skirts']
export function largerSizes(product) {
  const sizes = [...(product.availableShirtSizes || []), ...(product.availablePantsSizes || [])].map(sizeKey)
  if (sizes.some((size) => /^(?:[2-6]xl|[0-7]x|(?:1[4-9]|2\d|3\d)w)$/.test(size))) return true
  const numbers = sizes.map((size) => Number(size.match(/^\d+(?=$|\s*[x×])/)?.[0])).filter(Boolean)
  if (product.gender === 'Men') return WAIST_CATEGORIES.includes(product.category) && numbers.some((size) => size >= 40 && size <= 60)
  if (['Shoes', 'Accessories', 'Jewelry'].includes(product.category)) return false
  const waists = numbers.some((size) => size >= 23 && size <= 33 && size % 2) || sizes.some((size) => /^\d\d\s*[x×]/.test(size))
  if (waists) return numbers.some((size) => size >= 34 && size <= 50)
  // A lone "24" could be a waist, so an 18 to 28 counts as a dress size only next to a smaller one.
  return numbers.some((size) => size <= 16) && numbers.some((size) => size >= 18 && size <= 28)
}

// Shoes, jewelry, bags and scarves don't come in clothing sizes; a belt sold as S to L does.
const unsized = (product) => ['Shoes', 'Jewelry'].includes(product.category) || (product.category === 'Accessories' && !(product.availableShirtSizes || []).some((size) => /^(?:x{0,3}[sl]|m)$/.test(sizeKey(size))))
const listsSizes = (product) => Boolean(product.availableShirtSizes?.length || product.availablePantsSizes?.length)

// Plus and Big & Tall are about size, and stores do list sizes, so a piece must say it comes in one (or say it in its
// name). Every other body type is about shape, which stores don't list.
export const SIZED_TYPES = ['Plus', 'Big & Tall']
export const comesInSize = (product, type) => !SIZED_TYPES.includes(type) || unsized(product) || BODY_SIGNALS[type].test(product.name || '') || Boolean(storeCut(product.vendor)) || comesInPlus(product) || largerSizes(product)

// The cuts the Fit Guide says to go easy on ("goEasy" in src/data/fitGuide.js), as the words stores use for them.
const LEGS = '(?=.*\\b(?:pants?|trousers?|chinos?|jeans?|denim)\\b)'
const GO_EASY = {
  Women: {
    Athletic: /\b(?:padded|strong|puff(?:ed|y)?)[- ]shoulders?\b|\bshoulder pads?\b|\b(?:puff(?:ed|y)?|ruffled?|balloon)[- ]sleeves?\b/i,
    Petite: /\b(?:ultra|super|extra)[- ]high[- ](?:rise|waist(?:ed)?)\b/i,
    Tall: new RegExp(`\\bmini\\b(?=.*\\bsk(?:irt|ort)s?\\b)|\\bcapris?\\b|\\bculottes?\\b|\\bcrop(?:ped)?\\b.*\\b(?:blazer|coat)s?\\b|\\b(?:crop(?:ped)?|ankle)\\b${LEGS}`, 'i'),
  },
  Men: {
    Slim: /\bdouble[- ]breasted\b|\bskinny\b/i,
    Balanced: /\bskinny\b|\bbaggy\b|\boversized\b/i,
    Athletic: /\bdouble[- ]breasted\b|\bskinny\b|\bextra[- ]slim\b|\bboot ?-?cut\b|\bpeak lapels?\b|\bshoulder pads?\b/i,
    Broad: /\bdouble[- ]breasted\b|\bturtlenecks?\b|\broll ?-?necks?\b|\bhorizontal\b|\bwindowpane\b|\bskinny\b/i,
    'Big & Tall': /\bwindowpane\b|\bplaid\b|\bbaggy\b|\boversized\b/i,
    Short: new RegExp(`\\bbaggy\\b|\\bwide\\b${LEGS}|\\bwide[- ]leg\\b|\\bplatforms?\\b|\\bchunky\\b|\\boversized\\b|\\bovercoats?\\b|\\blong coats?\\b|\\bwindowpane\\b|\\bplaid\\b`, 'i'),
  },
}
export const goEasyOn = (product, gender, type) => Boolean(GO_EASY[gender]?.[type]?.test(product.name || ''))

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
// Whether the name (before any "with …") or color says every word, so "charcoal trousers" really are charcoal.
const saysIt = (product, words) => saysAll(`${product.name.split(/ with /i)[0]} ${product.color || ''}`, words)

export function shortlist(products, { search, type, taken, limit = SHORTLIST }) {
  const words = shapeWords(search)
  const named = new Set(products.filter((product) => saysIt(product, words)))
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
    if (!byStore.has(product.vendor)) byStore.set(product.vendor, [])
    byStore.get(product.vendor).push(product)
  }
  const list = []
  for (const byStore of ranks) {
    for (let turn = 0; list.length < limit; turn += 1) {
      const round = [...byStore.values()].map((items) => items[turn]).filter(Boolean)
      if (!round.length) break
      list.push(...round)
    }
  }
  return list.slice(0, limit)
}

// catalog must be the site's real listings (getRealProducts). Returns [{ label, search, products }].
export const shortlistsFor = (catalog, choices) => lookFor(catalog, choices).groups.map(({ label, search, products }) => ({ label, search, products }))

// Everything on the site that suits the choices, nothing left behind: the same lists carried on to their end, then the
// rest of the catalog by category. Returns { groups: [{ label, search, products }], rest: [{ category, label, products }] }.
export function everythingFor(catalog, choices) {
  const { type, category = '' } = choices
  const { own, groups: found, sure } = lookFor(catalog, choices)
  // An idea with only a few true matches keeps its short row; its looser ones go back to their own category.
  const thin = (group) => group.search && group.certain.filter((product) => saysIt(product, shapeWords(group.search))).length < PICKS
  const short = found.map((group) => (thin(group) ? { ...group, products: group.products.slice(0, PICKS), certain: [] } : group))
  const taken = new Set(short.flatMap(({ products }) => products.map((product) => product.id)))
  const carryOn = (found, search, first = []) => {
    const more = shortlist(found, { search, type, taken, limit: Infinity })
    more.forEach((product) => taken.add(product.id))
    return [...first, ...more]
  }
  const groups = short.map(({ label, search, products, certain }) => ({ label, search, products: carryOn(certain, search || '', products) }))
  const byCategory = new Map()
  own.forEach((product) => {
    if (taken.has(product.id) || (category && product.category !== category)) return
    if (!byCategory.has(product.category)) byCategory.set(product.category, [])
    byCategory.get(product.category).push(product)
  })
  const order = bodyCategories(choices.gender)
  const place = (key) => (order.includes(key) ? order.indexOf(key) : order.length)
  const rest = [...byCategory.keys()].sort((a, b) => place(a) - place(b)).map((key) => {
    const all = byCategory.get(key)
    const certain = all.filter(sure)
    const pool = certain.length >= PICKS ? certain : [...certain, ...all.filter((product) => !sure(product))]
    // One of each style first, then its other colors.
    const styles = carryOn(pool, '')
    return { category: key, label: key === 'Dresses' && choices.gender === 'Men' ? 'Jumpsuits' : categoryLabel(key), products: [...styles, ...pool.filter((product) => !taken.has(product.id))] }
  }).filter(({ products }) => products.length)
  // With one category chosen, the rest belongs to the same list.
  if (category && groups.length) return { groups: [{ ...groups[0], products: [...groups[0].products, ...rest.flatMap(({ products }) => products)] }], rest: [] }
  return { groups, rest }
}

function lookFor(catalog, { gender, type, category = '', priceTier = '', size = '' }) {
  const guide = guideFor(gender, type)
  if (!guide) return { own: [], groups: [], sure: () => false }
  // A size the shopper picked is the one that counts. Otherwise Plus and Big & Tall pieces must come in larger sizes;
  // men's jackets and suits rarely list any, so for Big & Tall those without a size list fill in after the sure ones.
  const sure = (product) => Boolean(size) || comesInSize(product, type)
  const suits = (product) => product.gender === gender && !wrongCut(product.name, type, product.vendor) && !goEasyOn(product, gender, type)
    && (sure(product) || (type === 'Big & Tall' && !listsSizes(product))) && (!priceTier || product.priceTier === priceTier) && sizeMatches(product, size)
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
  const lists = groups.map(({ label, search, found }) => {
    const certain = SIZED_TYPES.includes(type) ? found.filter(sure) : found
    const first = shortlist(certain, { search: search || '', type, taken })
    const rest = certain.length < found.length && first.length < PICKS ? shortlist(found.filter((product) => !sure(product)), { search: search || '', type, taken }) : []
    const products = [...first, ...rest].slice(0, SHORTLIST)
    products.forEach((product) => taken.add(product.id))
    return { label, search, products, certain }
  }).filter((group) => group.products.length)
  return { own, groups: lists, sure }
}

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
