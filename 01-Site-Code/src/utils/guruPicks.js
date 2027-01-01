import { saysAll, shapeWords, shortlist, strictSearch, wrongCut } from './bodyTypePicks'
import { sizeMatches } from './sizes'

// The Fashion Guru (an AI) only suggests words such as "cream linen blazer". The pieces shown are always looked up
// here, in the site's own listings, so nothing from outside our stores can appear.
const PICKS = 4
const NO_CLOTHING_SIZE = ['Shoes', 'Jewelry', 'Accessories']

// All the words first, then fewer: "cream linen blazer", "cream blazer", "linen blazer", "blazer".
function looser(search) {
  const words = search.split(' ')
  const fromFront = words.map((_, index) => words.slice(index).join(' '))
  return [fromFront[0], ...(words.length > 2 ? [`${words[0]} ${words.at(-1)}`] : []), ...fromFront.slice(1)]
}

// Pieces whose name or color says something the shopper wants to avoid are left out. Each group is named after the
// words that really found it, so the heading never promises more than the pieces show.
export function guruPicks(catalog, { gender, bodyType = '', priceTier = '', size = '' }, searches, avoid = []) {
  const unwanted = avoid.map(shapeWords).filter((words) => words.length)
  const own = catalog.filter((product) => product.gender === gender
    && (!bodyType || !wrongCut(product.name, bodyType, product.vendor))
    && (!priceTier || product.priceTier === priceTier)
    && !unwanted.some((words) => saysAll(`${product.name} ${product.color || ''}`, words))
    && (NO_CLOTHING_SIZE.includes(product.category) || sizeMatches(product, size)))
  const taken = new Set()
  const groups = []
  for (const search of searches) {
    for (const wanted of looser(search)) {
      if (groups.some((group) => group.search === wanted)) break
      const products = shortlist(strictSearch(own, wanted), { search: wanted, type: bodyType, taken }).slice(0, PICKS)
      if (!products.length) continue
      products.forEach((product) => taken.add(product.id))
      groups.push({ search: wanted, label: wanted[0].toUpperCase() + wanted.slice(1), products })
      break
    }
  }
  return groups
}
