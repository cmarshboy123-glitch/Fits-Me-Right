import { isSportswear } from './sportswear.js'
import { withoutUrgency } from './fastDelivery.js'
import { isDollar, roughUsd } from './currency.js'
import { categoryOfType, garmentIn, garmentMatch, garmentType, garmentWanted, isType } from './garment.js'
import { sizeKey, waistFits } from './sizes.js'
import { comesInPlus, storeCut } from './storeCuts.js'

export const shoppingColors = [
  { value: 'black', label: 'Black', swatch: '#171717', aliases: ['black', 'onyx', 'jet', 'pepper'] },
  { value: 'white', label: 'White', swatch: '#fffdfa', aliases: ['white', 'ivory', 'off white', 'off-white', 'eggshell', 'bone'] },
  { value: 'grey', label: 'Grey', swatch: '#8b8b86', aliases: ['grey', 'gray', 'silver grey', 'heather', 'charcoal', 'anthracite', 'graphite', 'pewter', 'basalt'] },
  { value: 'brown', label: 'Brown', swatch: '#6f442d', aliases: ['brown', 'chocolate', 'cocoa', 'camel', 'espresso', 'mocha', 'tan', 'taupe', 'tobacco', 'cognac', 'sienna', 'chestnut', 'teak', 'coffee', 'habana', 'tortoise', 'mink', 'carafe', 'palisander', 'walnut', 'mahogany', 'pecan', 'caramel', 'mole', 'hazelnut', 'toffee', 'toast', 'biscuit', 'latte', 'cinnamon'] },
  { value: 'beige', label: 'Beige & Cream', swatch: '#d8c6a4', aliases: ['beige', 'cream', 'sand', 'ecru', 'oatmeal', 'natural', 'khaki', 'champagne', 'nude', 'desert', 'warm stone', 'pale stone', 'vanilla', 'buttercream', 'neutral', 'creme'] },
  { value: 'red', label: 'Red', swatch: '#a82c2c', aliases: ['red', 'burgundy', 'wine', 'maroon', 'crimson', 'scarlet', 'zinfandel', 'cherry', 'merlot'] },
  { value: 'orange', label: 'Orange', swatch: '#d46a22', aliases: ['orange', 'rust', 'terracotta', 'coral', 'peach'] },
  { value: 'yellow', label: 'Yellow', swatch: '#d8ad23', aliases: ['yellow', 'mustard', 'goldenrod', 'lemon', 'honey', 'butterscotch'] },
  { value: 'green', label: 'Green', swatch: '#446348', aliases: ['green', 'olive', 'sage', 'emerald', 'mint', 'khaki green', 'lime', 'thyme', 'forest', 'hunter'] },
  { value: 'blue', label: 'Blue', swatch: '#355b82', aliases: ['blue', 'navy', 'cobalt', 'teal', 'turquoise', 'aqua', 'indigo', 'mid wash', 'light wash', 'dark wash', 'raw denim', 'rinse wash', 'dark rinse'] },
  { value: 'purple', label: 'Purple', swatch: '#745282', aliases: ['purple', 'violet', 'lavender', 'lilac', 'plum'] },
  { value: 'pink', label: 'Pink', swatch: '#d78fa3', aliases: ['pink', 'rose', 'blush', 'fuchsia', 'magenta'] },
  { value: 'metallic', label: 'Metallic', swatch: '#b7aa8c', aliases: ['metallic', 'gold', 'silver', 'bronze', 'copper'] },
  { value: 'multi', label: 'Multicolor', swatch: 'linear-gradient(135deg,#b83b3b,#d6a72b,#3f7550,#496ba8)', aliases: ['multicolor', 'multi color', 'multi-color', 'print', 'printed', 'patterned', 'floral', 'assorted', 'multi', 'polka dot'] },
]

// So "hermes" finds "Hermès" — most people won't type the accent.
const stripDiacritics = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '')
// So "tshirt" finds "T-Shirt" and "offwhite" finds "off-white" — most people
// don't type the hyphen, the way Google doesn't require one either.
const stripSeparators = (value) => value.replace(/[-_]+/g, '')
const normalize = (value) => stripSeparators(stripDiacritics(value.toLowerCase()))

// Order matters here too: category is decided by whichever entry's aliases
// appear first in this object, so a category whose aliases are all
// unambiguous nouns should come before one with broad style/activity
// adjectives — otherwise "running shoes" or "sports jacket" would get
// claimed by Activewear's "running"/"sport" before Shoes/Outerwear ever get
// a look at "shoes"/"jacket". Activewear's activity-adjective aliases are
// listed last for exactly that reason.
const rawCategoryAliases = {
  Jeans: ['jeans', 'jean', 'denim'],
  Pants: ['pants', 'pant', 'trousers', 'trouser', 'slacks', 'slack', 'chinos', 'chino', 'khakis', 'khaki', 'culottes', 'culotte'],
  Dresses: ['dress', 'dresses', 'gown'],
  Tops: ['shirt', 'shirts', 'blouse', 'blouses', 'top', 'tops', 'tee', 'tees', 't-shirt', 't-shirts', 'polo', 'polos'],
  Skirts: ['skirt', 'skirts', 'skort', 'skorts'],
  Shorts: ['shorts', 'short'],
  Outerwear: ['coat', 'coats', 'jacket', 'jackets', 'blazer', 'blazers', 'parka', 'parkas', 'trench', 'trenchcoat'],
  Knitwear: ['sweater', 'sweaters', 'jumper', 'jumpers', 'cardigan', 'cardigans', 'knitwear', 'hoodie', 'hoodies', 'sweatshirt', 'sweatshirts', 'crewneck', 'crewnecks'],
  // "tuxedo" is deliberately not a Suits word: it should find items that actually say tuxedo, not every suit.
  Suits: ['suit', 'suits'],
  Swimwear: ['swimwear', 'swimsuit', 'swimsuits', 'bikini', 'bikinis', 'trunks'],
  Intimates: ['underwear', 'lingerie', 'bra', 'bras', 'briefs', 'boxers'],
  Shoes: [
    'shoe', 'shoes', 'footwear', 'sneaker', 'sneakers', 'trainer', 'trainers', 'boot', 'boots', 'loafer', 'loafers',
    'sandal', 'sandals', 'heel', 'heels', 'pump', 'pumps', 'slipper', 'slippers', 'slide', 'slides', 'clog', 'clogs',
    'mule', 'mules', 'oxford', 'oxfords', 'espadrille', 'espadrilles', 'flat', 'flats', 'moccasin', 'moccasins',
  ],
  Jewelry: ['jewelry', 'jewellery', 'earrings', 'necklace', 'bracelet', 'ring'],
  Accessories: ['accessory', 'accessories', 'belt', 'belts', 'scarf', 'scarves', 'hat', 'hats', 'bag', 'bags'],
  // Matching two-piece sets. Listed after Jewelry and Accessories so "jewelry set" or "gift set" stays there.
  Sets: ['set', 'sets', 'co-ord', 'co-ords', 'coord', 'coords'],
  Activewear: ['activewear', 'sportswear', 'joggers', 'jogger', 'leggings', 'legging', 'tracksuit', 'tracksuits', 'athletic', 'athleisure', 'sport', 'sports', 'gym', 'workout', 'fitness', 'exercise', 'yoga', 'running'],
}
// Hyphens stripped once here so "tshirt" matches the "t-shirt" alias the
// same way it matches a hyphen-stripped source string.
const categoryAliases = Object.fromEntries(
  Object.entries(rawCategoryAliases).map(([category, aliases]) => [category, aliases.map(stripSeparators)]),
)

// Order matters: more specific multi-word phrases are listed before the
// single words they contain (e.g. "Business Casual" before "Casual") so a
// query like "business casual" is recognized as one dress code, not two.
const rawDressCodeAliases = {
  'Business Casual': ['business casual'],
  'Professional/Formal Business': ['professional formal business', 'professional business', 'formal business'],
  'Cocktail Dress': ['cocktail dress', 'cocktail'],
  'Black Tie': ['black tie', 'blacktie'],
  'Formal Attire': ['formal attire', 'formal wear', 'formalwear'],
  'Semi-Formal': ['semi formal', 'semiformal'],
  'Bohemian': ['bohemian', 'boho'],
  'Active Wear': ['active wear', 'activewear'],
  'Casual': ['casual'],
}
const dressCodeAliases = Object.fromEntries(
  Object.entries(rawDressCodeAliases).map(([dressCode, aliases]) => [dressCode, aliases.map(stripSeparators)]),
)

// One spelling per size: "Medium" and "M", "XXL" and "2XL", "30 × 32" and "30x32".
const normalizeSize = (size) => sizeKey(size).replace(/\s*[x×]\s*(?=\d)/, 'x').replace(/^(x*|\dx)-?(small|medium|large)$/, (_, x, word) => sizeKey(x + word[0]))
// A waist size on its own ("28") also fits a pair listed with its length ("28 × 32").
// Shoppers type "3x" and "3xl" for the same thing; plus-size stores list 3X.
const asXl = (size) => size.replace(/^(\dx)$/, '$1l')
const hasSize = (product, wanted) => [...(product.availablePantsSizes || []), ...(product.availableShirtSizes || [])].map(normalizeSize).some((size) => size === wanted || asXl(size) === asXl(wanted) || waistFits(size, wanted))

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const colorAliases = shoppingColors
  .flatMap((color) => color.aliases.map((alias) => ({ ...color, alias: stripSeparators(alias) })))
  .sort((a, b) => b.alias.length - a.alias.length)

const PATTERN_WORDS = new Set(['floral', 'print', 'printed', 'patterned', 'polka dot'])
// Words that go with another color ("Heather Blue", "Blue Floral") and only count when no other color is named.
const WEAK_COLORS = new Set([...PATTERN_WORDS, 'heather', 'natural', 'neutral', 'desert', 'assorted'])

// Colors repeat across thousands of products, so each distinct one is worked out once.
const colorFamilyCache = new Map()
export function productColorFamily(color = '') {
  const source = normalize(String(color))
  if (colorFamilyCache.has(source)) return colorFamilyCache.get(source)
  // "Light Pink/White" is a pink piece with white: the first color named is the main one.
  const named = (weak) => {
    for (const part of source.split(/[/,&+|]| with | w /)) {
      const found = colorAliases.find(({ alias }) => WEAK_COLORS.has(alias) === weak && new RegExp(`\\b${escapeRegExp(alias)}\\b`).test(part))
      if (found) return found.value
    }
    return ''
  }
  const family = named(false) || named(true)
  colorFamilyCache.set(source, family)
  return family
}

// The colors a search names, in the order typed. "Coral pink" and "olive green" are one color each.
const PLAIN_COLORS = new Set([...shoppingColors.map((color) => color.value), 'gray', 'navy', 'cream', 'tan', 'gold', 'silver'])
function colorsIn(text) {
  const found = []
  for (const entry of colorAliases) {
    if (PATTERN_WORDS.has(entry.alias)) continue
    for (const match of text.matchAll(new RegExp(`\\b${escapeRegExp(entry.alias)}\\b`, 'g'))) {
      const start = match.index
      const end = start + entry.alias.length
      if (!found.some((other) => start < other.end && end > other.start)) found.push({ ...entry, start, end })
    }
  }
  found.sort((a, b) => a.start - b.start)
  const joined = []
  for (const entry of found) {
    const last = joined[joined.length - 1]
    if (last && entry.start === last.end + 1 && text[last.end] === ' ' && PLAIN_COLORS.has(entry.alias) && !PLAIN_COLORS.has(last.alias)) {
      if (last.value !== entry.value) joined[joined.length - 1] = { ...entry, before: last.alias }
      else last.end = entry.end
    } else joined.push({ ...entry })
  }
  const strong = joined.filter((entry) => !WEAK_COLORS.has(entry.alias))
  const list = strong.length > 0 ? strong : joined
  return [list[0], list.find((entry) => entry.value !== list[0].value)]
}

export const shoppingCategories = ['Pants', 'Jeans', 'Tops', 'Dresses', 'Skirts', 'Shorts', 'Outerwear', 'Knitwear', 'Suits', 'Sets', 'Activewear', 'Swimwear', 'Intimates', 'Shoes', 'Jewelry', 'Accessories']

// Shoe-type words in a query ("boots", "heels") narrow within the Shoes
// category. Category alone can't — every shoe is category Shoes — and product
// names don't always spell out the type ("Air Max Pulse" is a sneaker, a
// "Derby Shoe" is an oxford), so each type also lists the model/style words
// that imply it.
const shoeTypes = [
  { query: /\b(sneakers?|trainers?|(running|training|gym|workout|athletic|tennis) shoes?)\b/, name: /sneaker|trainer|runner|running|air max|air force|ultraboost|cloud|jordan|dunk|court|slip-on|cup/ },
  { query: /\bboots?\b/, name: /boot|chelsea|chukka|combat/ },
  { query: /\bloafers?\b/, name: /loafer|moccasin|monolith|penny/ },
  { query: /\bsandals?\b/, name: /sandal|slide|gizeh|arizona|slingback|thong/ },
  { query: /\b(heels?|pumps?)\b/, name: /heel|\bpumps?\b|stiletto|slingback|kitten/ },
  { query: /\bslippers?\b/, name: /slipper|scuff|tasman|tazz|slide/ },
  { query: /\bslides?\b/, name: /slide|slipper|scuff/ },
  { query: /\bclogs?\b/, name: /clog|boston/ },
  { query: /\bmules?\b/, name: /mule|clog|slide/ },
  { query: /\boxfords?\b/, name: /oxford|derby|brogue/ },
  { query: /\bespadrilles?\b/, name: /espadrille/ },
  { query: /\bflats?\b/, name: /flat|ballet|mary jane/ },
  { query: /\bmoccasins?\b/, name: /moccasin|loafer/ },
]
const SNEAKER_MAKERS = /^(adidas|nike|jordan|new balance|asics|puma|vans|converse|saucony|hoka|on running|reebok|k-swiss|dc shoes)\b/i
const NOT_SNEAKERS = /\b(boots?|booties?|slides?|sandals?|flip|clogs?|mules?|slippers?|loafers?|cleats?|heels?)\b/i
function shoeTypeMatches(product, raw) {
  const wanted = shoeTypes.find(({ query }) => query.test(raw.toLowerCase()))
  // "Samba" and "Club C" don't say sneaker, so a sneaker maker's pair counts as one unless its name says otherwise.
  if (wanted === shoeTypes[0] && /\b(sneakers?|trainers?)\b/i.test(raw) && SNEAKER_MAKERS.test(product.brand || product.vendor || '') && !NOT_SNEAKERS.test(product.name)) return true
  return !wanted || wanted.name.test(`${product.name} ${product.fitNote || ''}`.toLowerCase())
}

// "baby" alone is a color ("baby blue") or a cut ("baby tee"), so it only means a baby next to these words.
const kidsWords = /\b(kids?|children|childrens|child|boys?|girls?|toddlers?|infants?|newborns?|babies|baby (?=(?:clothes|clothing|boys?|girls?|shoes|booties|outfits?|onesies?|gifts?)\b))'?s?\b/

// Conversational filler ("show me some nice purple clothing") carries no
// filtering signal and, worse, never appears verbatim in any product's
// fields — left in, a single stray word like "clothing" or "please" would
// zero out results for an otherwise perfectly reasonable search. Stripped
// from the leftover text after every structured signal (price/size/dress
// code/color/category) has already claimed its words.
const stopwordList = ['clothing', 'clothes', 'wear', 'wearing', 'apparel', 'items?', 'stuff', 'things', 'gear', 'outfits?', 'garments?', 'pieces?', 'products?', 'wardrobe', 'fashion', 'looks?', 'style', 'styles', 'some', 'any', 'a', 'an', 'the', 'and', 'or', 'of', 'in', 'on', 'to', 'with', 'nice', 'good', 'cool', 'cute', 'pretty', 'want', 'wanting', 'looking', 'need', 'needs', 'find', 'show', 'me', 'please', 'for', 'something', 'anything', 'cheap', 'affordable', 'inexpensive', 'expensive', 'pricey', 'trendy', 'stylish', 'quality', 'best', 'super', 'really', 'very', 'price', 'prices', 'priced']
const stopwords = new RegExp(`\\b(${stopwordList.join('|')})\\b`, 'gi')

const NARROW_WORDS = /^(?:henley|capri|culotte|choker|lariat|pendant|hoop|stud|ear cuff|huggie|bangle|anklet|halter|tunic|bustier|cami|camisole|bomber|trucker|shacket|balaclava|visor|beret|fedora|windbreaker|anorak|espadrille|bandana|shawl|duffel|duffle|satchel|hobo|cummerbund|bow ?tie|(?:silk|knit|wool|skinny|striped|satin) tie|pocket square|robe|nightgown|sarong|cover ?up|chelsea boot|chukka|slingback|stiletto|mary jane|ballet flat|skort|gilet|waistcoat|thong|garter|sweater vest|puffer vest|one piece|bikini (?:top|bottom)|pajama (?:pant|short|shirt|top|set)|sundress)(?:e?s)?$/

// Words people split or join differently from the stores, and other names for a brand.
const SPELLINGS = [
  [/\bback ?packs?\b/g, 'backpack'], [/\bbow[ -]ties?\b/g, 'bowtie'], [/\bsun dress(es)?\b/g, 'sundress$1'], [/\bover[ -]sized?\b/g, 'oversized'],
  [/\bjump suits?\b/g, 'jumpsuit'], [/\bsweat (shirt|pant)(s?)\b/g, 'sweat$1$2'], [/\bear rings?\b/g, 'earrings'], [/\bsun glasses\b/g, 'sunglasses'],
  [/\bturtle neck\b/g, 'turtleneck'], [/\b(pant|track|swim|body|cat) suit(s?)\b/g, '$1suit$2'], [/\bneck lace\b/g, 'necklace'], [/\bover coat(s?)\b/g, 'overcoat$1'], [/\bpea coat(s?)\b/g, 'peacoat$1'], [/\bunder shirt(s?)\b/g, 'undershirt$1'],
  // One letter alone is not searched, so "v neck" would find every neckline.
  [/\b([uv])[ -]necks?\b/g, '$1neck'], [/\bcuff[ -]links?\b/g, 'cufflinks'], [/\bhouse (?:shoes?|slippers?)\b/g, 'slippers'], [/\bdesert boots?\b/g, 'chukka boots'],
  [/\bplus[ -]sized?\b/g, 'plussize'], [/\bbig (?:and|&|n) tall\b/g, 'bigtall'],
  // Read word by word, "mother of the bride" is the store Mother Denim and "new years eve" is New York.
  [/\bmother of (?:the )?(?:bride|groom)\b/g, 'wedding guest'], [/\bnew year'?s?(?: eve)?(?= |$)/g, 'party'], [/\bvalentine'?s?(?: day)?\b/g, 'date night'], [/\bbaby shower\b/g, 'shower'],
  [/\bsleep ?wear\b/g, 'pajamas'], [/\bhigh[ -]heel(?:ed)? (?=boot|bootie|sandal|shoe|pump|loafer|mule)/g, 'heeled '], [/\bhigh[ -]heels?\b/g, 'heels'],
  [/\b(?:doc|doctor) marten'?s?\b/g, 'dr martens'], [/\bme and em\b/g, 'me+em'], [/\b(?:the )?frye (?:company|co)\b/g, 'frye'], [/\bh and m\b/g, 'h&m'], [/\bdolce and gabbana\b/g, 'dolce & gabbana'],
]
const PRICE_NOTES = [
  // "$1,000" and "$1k" are numbers; "$50-$100" must keep its dash, which is dropped from words further on.
  [/(\d),(?=\d{3}\b)/g, '$1'], [/\$\s*(\d+(?:\.\d+)?)k\b/g, (_, n) => `$${Number(n) * 1000}`],
  [/(\$\s*\d+(?:\.\d+)?)\s*[-–—]\s*\$?\s*(?=\d)/g, '$1 to $'], [/\b(\d+)\s*[-–—]\s*(\d+)\s*dollars\b/g, '$$$1 to $$$2'],
]
// How people ask in a sentence. Only whole phrases, so names like "What Are The Chances Shorts" are left alone.
const SENTENCES = [
  [/\b(?:what|where|which|how)(?: (?:kind|type|sort) of)? (?:can|should|could|do|would) (?:i|you|we)\b/g, ' '], [/\b(?:can|could|do|would|will) you (?:please )?(?:have|sell|carry|show|find|help|recommend|suggest)\b/g, ' '],
  [/\b(?:i am|i'm|im|i) (?=(?:need|want|looking|look|searching|would|trying|going|love|like)\b)/g, ' '], [/\b(?:i would|i'd|would) like\b|\bsearching for\b|\bgoing to\b|\btrying to\b/g, ' '],
  [/^\s*(?:buy|shop|get|wear)\b/, ' '],
  [/\b(?:for|to) (?:my |our |a |the )?(?:wife|girlfriend|fiancee|mom|mum|mother|mama|sister|aunt|grandma|grandmother|niece)\b/g, 'for women'],
  [/\b(?:for|to) (?:my |our |a |the )?(?:husband|boyfriend|fiance|dad|father|papa|brother|uncle|grandpa|grandfather|nephew)\b/g, 'for men'],
  [/\b(?:for|to) (?:my |our |a |the )?(?:son|daughter|child|children|kids?|grandson|granddaughter)\b/g, 'for kids'], [/\bfor my\b/g, 'for'],
]
const tidyQuery = (query) => [...SENTENCES, ...PRICE_NOTES, ...SPELLINGS].reduce((text, [from, to]) => text.replace(from, to), stripDiacritics(String(query).toLowerCase()).replace(/[‘’]/g, "'")).replace(/^\s+/, '')

const AMOUNT = '\\$?\\s*(\\d+(?:\\.\\d{1,2})?)(?![\\d.]*\\d|\\s*(?:%|x\\s*\\d|inch|cm\\b|mm\\b|feet|ft\\b))'
const priceWords = (pattern) => new RegExp(pattern.replace(/AMOUNT/g, AMOUNT))
const PRICES = {
  range: priceWords('(?:\\b(?:between|from)\\s*AMOUNT\\s*(?:to|and)\\s*AMOUNT|\\$\\s*(\\d+(?:\\.\\d{1,2})?)\\s*(?:to|and)\\s*AMOUNT)(?:\\s*dollars?)?'),
  max: priceWords('\\b(?:under|below|less than|cheaper than)\\s*AMOUNT'),
  maxOrEqual: priceWords('\\b(?:up to|max(?:imum)?(?: of)?|at most|no more than|within)\\s*AMOUNT|\\$?(\\d+(?:\\.\\d{1,2})?)\\s*(?:dollars?\\s*)?(?:or less|or under|and under|max)\\b'),
  min: priceWords('\\b(?:over|above|more than)\\s*AMOUNT'),
  minOrEqual: priceWords('\\b(?:at least|starting at|from)\\s*AMOUNT|\\$?(\\d+(?:\\.\\d{1,2})?)\\s*(?:dollars?\\s*)?(?:or more|or over|and up|and over)\\b'),
  about: priceWords('(?:\\b(?:around|about|roughly|approximately|approx)\\s*AMOUNT|\\$\\s*(\\d+(?:\\.\\d{1,2})?)|\\b(\\d+(?:\\.\\d{1,2})?)(?= dollars?\\b))'),
}
// "cheap" and "expensive" are not in any product's name: they ask for an order.
const CHEAP = /\b(?:cheap(?:est|er)?|affordable|inexpensive|budget|low(?:est)? (?:cost|priced?))\b/
const EXPENSIVE = /\b(?:(?:most )?expensive|pricey|priciest|high(?:est)? priced?|high[ -]?end)\b/

function readPrices(source) {
  const none = { minPrice: null, maxPrice: null, priceInclusive: false, aboutPrice: null, words: [] }
  const amount = (match) => Number(match.slice(1).find((value) => value !== undefined))
  const range = source.match(PRICES.range)
  if (range) {
    const [a, b] = range.slice(1).filter((value) => value !== undefined).map(Number)
    return { ...none, minPrice: Math.min(a, b), maxPrice: Math.max(a, b), priceInclusive: true, words: [range[0]] }
  }
  const max = source.match(PRICES.max) || source.match(PRICES.maxOrEqual)
  const min = source.match(PRICES.min) || source.match(PRICES.minOrEqual)
  if (max || min) return { ...none, maxPrice: max ? amount(max) : null, minPrice: min ? amount(min) : null, priceInclusive: !(PRICES.max.test(source) || PRICES.min.test(source)), words: [max?.[0], min?.[0]].filter(Boolean) }
  // A price on its own means about that much: a quarter either way.
  const about = source.match(PRICES.about)
  if (about && amount(about) > 0) return { ...none, aboutPrice: amount(about), minPrice: Math.round(amount(about) * 0.75), maxPrice: Math.round(amount(about) * 1.25), priceInclusive: true, words: [about[0]] }
  return none
}

const LETTER_SIZE = '(?:x{1,3}|[2-5]x?)?(?:s|m|l|small|medium|large)'
function readSize(source, wanted) {
  // "size 8", "in size M", "size 32x30". Whole word only: "oversized" is a style, not a size, and the
  // size has to look like one ("plus size dress" does not mean size "dress").
  const said = source.match(new RegExp(`(?:\\bin\\s+)?\\b(?:size|waist)\\s*[:#]?\\s*((?:us\\s*)?\\d{1,2}(?:\\.5)?(?:\\s*[x×]\\s*\\d{1,2})?|${LETTER_SIZE})\\b`))
  if (said) return { size: said[1].replace(/^us\s*/, ''), words: said[0] }
  // "xl hoodie", "2xl", "30x32 jeans", "28 waist", "w30 l32".
  const pair = source.match(/\bw?(\d\d)\s*(?:[x×]|w?\s*[/ ]?\s*l)\s*(\d\d)l?\b/)
  if (pair) return { size: `${pair[1]}x${pair[2]}`, words: pair[0] }
  const alone = source.match(/\b(\d\d)(?= (?:inch )?waist\b)|\b(x{1,3}(?:s|l|small|large)|[1-7]xl?|[2-4]?xlt)\b/)
  if (alone) return { size: (alone[1] || alone[2]).replace(/^(\d)x$/, '$1xl'), words: alone[1] ? `${alone[1]} waist` : alone[0] }
  // "medium sweater", but not "medium wash jeans", "large tote" or "small floral print dress".
  if (!wanted || ['Accessories', 'Jewelry', 'Shoes'].includes(wanted.category)) return null
  const word = source.match(/\b(small|medium|large)\b(?! (?:wash|print|logo|check|stripe|plaid|floral|leopard|graphic|impact|support|rise|weight|heel|dark|light|blue|gr[ae]y|brown|indigo|bag|hoops?))|(?<=\s)(s|m|l)$/)
  return word ? { size: word[1] || word[2], words: word[0] } : null
}

// "baby blue", "dark green", "hot pink": the shade ranks, the color itself decides.
const SHADES = 'baby|sky|royal|powder|hot|pale|light|dark|bright|deep|pastel|neon|midnight|dusty|ice|steel|electric|cherry|forest|hunter|burnt|army|kelly'

export function parseShoppingIntent(input = '') {
  let source = normalize(tidyQuery(input.trim())).replace(/\bmngo\b/g, 'mango')
    // How people ask for lengths and for the classic, in the words stores use.
    .replace(/\blong (dress(?:es)?|skirts?)\b/g, 'maxi $1').replace(/\bshort (dress(?:es)?|skirts?)\b/g, 'mini $1').replace(/\blittle (?=black dress)/g, '')
  source = source.replace(/\/(?=[a-z])/g, ' ')
  let remainder = source
  const { words: priceText, ...prices } = readPrices(source)

  // Detected first, and excluded from the text color/category checks below —
  // otherwise "black tie" reads as color "black" plus leftover text "tie"
  // and silently drops every black-tie item that isn't literally black.
  let dressCodeAlias = ''
  const dressCodeEntry = Object.entries(dressCodeAliases).find(([, aliases]) => {
    const found = aliases.find((alias) => new RegExp(`\\b${alias}\\b`).test(source))
    if (found) dressCodeAlias = found
    return Boolean(found)
  })
  const dressCode = dressCodeEntry?.[0] || ''
  const sourceWithoutDressCode = dressCodeAlias ? source.replace(new RegExp(`\\b${escapeRegExp(dressCodeAlias)}\\b`, 'g'), ' ') : source

  // "Purple Label" is Ralph Lauren's line, not the color purple, so it stays a name to match.
  // "rose gold" is a metal, not the color rose (pink).
  const sourceForColor = sourceWithoutDressCode.replace(/\bpurple label\b/g, ' ').replace(/\brose[ -]gold\b/g, ' gold ')
  // Pattern words (floral, printed) describe the design, not a color: they stay as words to match in the name,
  // so "floral dress" lists dresses that say floral, whatever their color.
  // "Blue and white" is a blue piece with white, or the other way round: the first color leads, the second must be there too.
  const [colorMatch, secondColor] = colorsIn(sourceForColor)
  const color = colorMatch?.value || ''
  // Category still checks the full source (not sourceWithoutDressCode) — a
  // dress code phrase like "cocktail dress" should narrow to actual dresses,
  // not just drop the category the way it drops color's false "black" match.
  const matchesCategory = ([, aliases]) => aliases.some((alias) => new RegExp(`\\b${alias}\\b`).test(source))
  let categoryEntry = Object.entries(categoryAliases).find(matchesCategory)
  // "denim jacket" or "denim skirt" is that garment made of denim, not jeans: "denim" alone must not pick Jeans
  // when the search also names another garment. (The word "denim" stays in the search as a word to match.)
  if (categoryEntry?.[0] === 'Jeans' && !/\b(jeans?|jeggings?)\b/.test(source)) {
    const garment = Object.entries(categoryAliases).find((entry) => entry[0] !== 'Jeans' && matchesCategory(entry))
    if (garment) categoryEntry = garment
  }
  // A sports bra is sportswear, not underwear ("bra" alone would send it to Intimates and list boxers).
  const sportsBra = /\bsports? bras?\b/.test(source)
  // The garment asked for, when the search names one: "hoodie" means hoodies, not all knitwear.
  const wanted = garmentWanted(source)
  const garment = wanted && !wanted.whole ? wanted.type : ''
  const sizeFound = readSize(source, wanted)
  const order = EXPENSIVE.test(source) && !/\binexpensive\b/.test(source) ? 'high' : CHEAP.test(source) ? 'low' : ''
  const category = sportsBra ? 'Activewear' : wanted ? wanted.category || undefined : categoryEntry?.[0]
  // The exact word that picked the category ("hoodie", "trouser"), so items that
  // literally contain it can be ranked above the rest of that category.
  const categoryWord = wanted ? wanted.words : categoryEntry ? categoryEntry[1].find((alias) => new RegExp(`\\b${alias}\\b`).test(source)) : ''

  priceText.forEach((words) => { remainder = remainder.replace(words, ' ') })
  if (sizeFound) remainder = remainder.replace(new RegExp(`(^|\\s)${escapeRegExp(sizeFound.words)}(?=\\s|$)`), ' ').replace(/\bwaist\b/, ' ')
  if (order) remainder = remainder.replace(CHEAP, ' ').replace(EXPENSIVE, ' ')
  if (dressCodeAlias) remainder = remainder.replace(new RegExp(`\\b${escapeRegExp(dressCodeAlias)}\\b`, 'g'), ' ')
  // "khakis" are any color of chino, khaki ones first.
  let colorWord = colorMatch?.alias || (/\bkhakis\b/.test(source) ? 'khaki' : '')
  if (colorMatch) {
    const shade = color === 'metallic' ? remainder.match(/\brose gold\b/) : remainder.match(new RegExp(`\\b(?:${SHADES}) ${escapeRegExp(colorWord)}\\b`))
    // "navy blue" and "olive green" are navy and olive: the second word adds nothing.
    if (colorWord === color) colorWord = shoppingColors.find((entry) => entry.value === color).aliases.find((alias) => alias !== color && remainder.includes(`${alias} ${color}`)) || colorWord
    const plain = color !== 'metallic' && colorWord !== color ? new RegExp(`\\b${escapeRegExp(colorWord)} ${color}\\b`) : null
    if (shade) [colorWord] = shade
    if (colorMatch.before) remainder = remainder.replace(new RegExp(`\\b${escapeRegExp(colorMatch.before)}\\b`), ' ')
    remainder = remainder.replace(shade ? shade[0] : plain && plain.test(remainder) ? plain : new RegExp(`\\b${escapeRegExp(colorWord)}\\b`, 'g'), ' ')
  }
  // Activewear is a broad bucket ("black joggers" shouldn't list every black
  // tank top), so a specific item word in it stays in the search as a word to match.
  // Likewise Jewelry and Accessories are many different things: "gold earrings" must not list gold necklaces, so the
  // specific word (earrings, belt, wallet) stays as a word to match, unless it is only the general name of the category.
  const GENERAL_WORDS = ['jewelry', 'jewellery', 'jewels', 'accessories', 'accessory']
  const keepCategoryWord = !garment && ((category === 'Activewear' && ['joggers', 'jogger', 'leggings', 'legging', 'tracksuit', 'tracksuits'].includes(categoryWord)) ||
    (['Jewelry', 'Accessories'].includes(category) && Boolean(categoryWord) && !GENERAL_WORDS.includes(categoryWord)))
  // A word narrower than its garment ("henley" among shirts, "hoops" among earrings) stays in the search.
  if (wanted && !NARROW_WORDS.test(wanted.words)) remainder = remainder.replace(new RegExp(`\\b${escapeRegExp(wanted.words)}\\b`, 'g'), ' ')
  if (category && !garment) categoryAliases[category].forEach((alias) => { if (!(keepCategoryWord && alias === categoryWord)) remainder = remainder.replace(new RegExp(`\\b${alias}\\b`, 'g'), ' ') })

  // Conversational filler ("show me some nice purple clothing") carries no
  // filtering signal and, worse, never appears verbatim in any product's
  // fields — left in, a single stray word like "clothing" or "please" would
  // zero out results for an otherwise perfectly reasonable search. Stripped
  // here, after every structured signal (price/size/dress code/color/
  // category) has already claimed its words from remainder.
  const text = remainder
    .replace(/\$|\bdollars?\b|\bfor women\b|\bfor men\b|\bwomen'?s?\b|\bmen'?s?\b|\b(for )?(him|his|her|hers|guys?|ladies)\b|\b(gifts?|presents?|ideas?)\b/gi, ' ')
    .replace(new RegExp(kidsWords.source, 'gi'), ' ')
    .replace(stopwords, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return {
    raw: input,
    text,
    color,
    secondColor: secondColor?.value || '',
    secondColorWord: secondColor?.alias || '',
    // gold, silver, bronze or copper: all one "metallic" family, but a shopper asking for silver does not want gold.
    // Only a named metal narrows (gold vs silver); the general word "metallic" accepts any of them.
    colorShade: color === 'metallic' && ['gold', 'silver', 'bronze', 'copper'].includes(colorMatch.alias) ? colorMatch.alias : '',
    category,
    categoryWord,
    garment,
    colorWord,
    dressCode,
    ...prices,
    order,
    size: sizeFound ? normalizeSize(sizeFound.size) : '',
    // "for him" / "for her" (as in "gift for him") mean men's or women's pieces.
    gender: /\bwomen'?s?\b|\b(for )?(her|hers|ladies)\b|\bpantsuits?\b/.test(source) ? 'Women' : /\bmen'?s?\b|\b(for )?(him|his|guys?)\b/.test(source) ? 'Men' : kidsWords.test(source) ? 'Children' : '',
  }
}

// ---------------------------------------------------------------------------
// Matching and ranking
//
// A search is split into hard filters (color, category, price, size, gender,
// dress code) that must hold, and the leftover descriptive words ("barrel",
// "wide leg") that are scored. Scoring is forgiving the way a web search is:
// plurals match, small typos match, and related style words match, and the best
// matches come first.
// ---------------------------------------------------------------------------

// Related style words. A word in a group also finds the others in it, but at a
// lower score than the word itself. Kept tight on purpose, so a group never
// drags in unrelated items.
// Crude singular form, applied to both sides, so "trousers" finds "trouser" and "dresses" finds "dress".
const stem = (word) => {
  if (word.length <= 3 || /(ss|us|is)$/.test(word)) return word
  if (/(sses|ches|shes|xes)$/.test(word)) return word.slice(0, -2)
  return word.endsWith('s') ? word.slice(0, -1) : word
}

// Well-known names of ordinary words. Read word by word, "free people" lists anything free or for people; read whole, it
// finds that brand or honestly finds nothing. Add a name here only if it is made of everyday words or first names.
const KNOWN_BRANDS = ['free people', 'todd snyder', 'banana republic', 'urban outfitters', 'old navy', 'ralph lauren', 'calvin klein', 'tommy hilfiger', 'michael kors', 'kate spade', 'tory burch', 'marc jacobs', 'jimmy choo', 'louis vuitton', 'saint laurent', 'stella mccartney', 'rag and bone', 'north face', 'american eagle', 'brooks brothers', 'cole haan', 'dr martens', 'fashion nova', 'bottega veneta', 'miu miu', 'golden goose', 'stuart weitzman', 'sam edelman', 'under armour', 'vera wang', 'eileen fisher', 'hugo boss', 'paul smith', 'ted baker', 'river island', 'pretty little thing', 'lucky brand', 'true religion']
// One-word names that look like, or are one letter from, an everyday word ("hermes" and "here").
const EXACT_NAMES = new Set(['crocs', 'hermes', 'gucci', 'prada', 'chanel', 'dior', 'fendi', 'celine', 'loewe', 'burberry', 'versace', 'valentino', 'givenchy', 'balenciaga', 'moncler', 'zara', 'mango', 'reformation', 'lululemon', 'revolve', 'coach', 'frye', 'sorel'])

// Words that mean the same in a name, however the store writes them. Each piece whose name has one also answers to the others.
const SAME_WORDS = [
  [/\bhigh (?:rise|waist(?:ed)?)\b/, ['rise', 'waist', 'waisted', 'waisted']], [/\blow (?:rise|waist(?:ed)?)\b/, ['rise', 'waist', 'waisted']], [/\bmid (?:rise|waist(?:ed)?)\b/, ['rise', 'waist', 'waisted']],
  [/\bcrewnecks?\b/, ['crew', 'neck']], [/\bcutouts?\b/, ['cut', 'out']], [/\bbutton (?:up|down|front)\b/, ['up', 'down']], [/\b(?:full zip|zip front)\b/, ['zip', 'up']],
  [/\bstripe[ds]?\b/, ['stripe', 'striped']], [/\bpleat(?:s|ed)?\b/, ['pleat', 'pleated']], [/\bruffle[ds]?\b/, ['ruffle', 'ruffled']], [/\brib(?:bed)?\b/, ['rib', 'ribbed']],
  [/\bcrop(?:ped)?\b/, ['crop', 'cropped']], [/\bbead(?:s|ed)?\b/, ['bead', 'beaded']], [/\bembroider(?:y|ed)\b/, ['embroidery', 'embroidered']], [/\bfringed?\b/, ['fringe', 'fringed']],
  [/\b(?:distressed|ripped|destroyed|shredded)\b/, ['ripped', 'distressed']],
]
const alsoCalled = (name) => SAME_WORDS.flatMap(([pattern, words]) => (pattern.test(name) ? words : []))

const synonymGroups = [
  ['barrel', 'horseshoe', 'balloon', 'curved leg'],
  ['baggy', 'slouchy', 'loose fit', 'oversized'],
  ['wide leg', 'palazzo', 'wide'],
  ['skinny', 'slim fit', 'narrow'],
  ['bootcut', 'flare', 'flared'],
  ['straight leg', 'straight'],
  ['cargo', 'utility'],
  ['jogger', 'sweatpants', 'sweat pants', 'track pants', 'trackpants'],
  ['hoodie', 'hooded sweatshirt'],
  ['tee', 't shirt', 'tshirt'],
  ['trainers', 'sneakers', 'kicks'],
  ['purse', 'handbag', 'bag'],
  ['sunglasses', 'shades'],
  ['blazer', 'sport coat'],
  ['pullover', 'sweater', 'jumper'],
  ['gown', 'evening dress'],
  ['bikini', 'swimsuit'],
  ['mom jeans', 'high rise jeans'],
  ['cowboy', 'cowgirl', 'western'],
  ['heeled', 'heel'],
  ['knit', 'knitted'],
  ['jean', 'denim'],
  ['button down', 'button up'],
  ['checked', 'checkered', 'gingham', 'plaid', 'tartan'],
  ['camouflage', 'camo'],
  ['pajama', 'pyjama', 'sleep'],
  ['sparkly', 'sparkle', 'glitter', 'sequin'],
]

// Occasions and seasons are not product words, so nothing is *named* "interview". These point one way, from the
// occasion to the kinds of piece people mean by it. A piece that literally says the word still ranks first.
const occasionGroups = [
  [['interview', 'office', 'work', 'business', 'professional', 'corporate'], ['blazer', 'trouser', 'pencil skirt', 'blouse', 'button down', 'sheath', 'dress pants', 'loafer', 'tailored']],
  [['party', 'club', 'nye'], ['sequin', 'satin', 'cocktail', 'velvet', 'mini dress', 'bodycon', 'metallic', 'sparkle']],
  [['date', 'night', 'dinner'], ['satin', 'silk', 'midi dress', 'mini dress', 'wrap', 'velvet', 'cocktail']],
  [['wedding', 'guest', 'bridesmaid', 'gala', 'prom', 'formal', 'evening'], ['gown', 'maxi dress', 'midi dress', 'satin', 'silk', 'floral', 'cocktail', 'tuxedo']],
  [['brunch', 'garden', 'shower'], ['floral', 'midi dress', 'linen', 'sundress', 'wrap', 'cotton']],
  [['beach', 'vacation', 'resort', 'cruise', 'honeymoon', 'summer', 'holiday'], ['linen', 'sundress', 'swim', 'sandal', 'floral', 'maxi', 'cotton', 'straw']],
  [['winter', 'cold', 'warm'], ['coat', 'wool', 'knit', 'sweater', 'puffer', 'cashmere', 'fleece']],
  [['casual', 'weekend', 'everyday', 'travel'], ['tee', 'jeans', 'sneaker', 'hoodie', 'sweatshirt', 'cotton', 'denim']],
  [['church', 'funeral'], ['midi dress', 'long sleeve', 'blouse', 'skirt', 'blazer']],
  // The rest are not occasions, but work the same way: a word shoppers use for pieces whose names say it differently.
  [['running', 'gym', 'workout', 'training', 'exercise'], ['performance', 'active', 'athletic', 'sport', 'training', 'running']],
  [['snow', 'ski'], ['winter', 'shearling', 'puffer', 'insulated', 'waterproof', 'sherpa']],
  [['waterproof'], ['rain', 'gore tex', 'water repellent', 'water resistant', 'weatherproof']],
  [['hawaiian'], ['aloha', 'camp collar', 'camp shirt', 'tropical', 'hibiscus', 'palm']],
  [['animal'], ['leopard', 'zebra', 'snake', 'cheetah', 'cow print', 'tiger', 'crocodile']],
  [['sustainable'], ['organic', 'recycled', 'hemp', 'bio based']],
  [['lounge'], ['loungewear', 'sweat', 'pajama', 'fleece']],
  [['festival', 'concert'], ['boho', 'fringe', 'crochet', 'denim short', 'boot']],
]

const occasionWords = new Set(occasionGroups.flatMap(([words]) => words))
const termKey = (term) => (term.includes(' ') ? term : stem(term))
const cleanTerm = (term) => normalize(term).replace(/\s+/g, ' ')
const synonymIndex = new Map()
synonymGroups.forEach((group) => group.forEach((term) => {
  const key = termKey(cleanTerm(term))
  const others = group.filter((other) => other !== term).map(cleanTerm)
  synonymIndex.set(key, [...new Set([...(synonymIndex.get(key) || []), ...others])])
}))
occasionGroups.forEach(([words, related]) => words.forEach((word) => {
  const key = termKey(cleanTerm(word))
  synonymIndex.set(key, [...new Set([...(synonymIndex.get(key) || []), ...related.map(cleanTerm)])])
}))

// "Levi's" is searched as "levis" or "levi", "kids'" as "kids", so both spellings find it.
const unpossess = (value) => value.replace(/([a-z0-9])['’]s\b/g, '$1s $1').replace(/['’]/g, '')
const wordsOf = (value) => unpossess(value).split(/[^a-z0-9]+/).filter(Boolean)

// Number of single-letter edits (insert, delete, change, or swap two neighbors)
// between two words, or Infinity once it can't stay within `limit`.
function editDistance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return Infinity
  let beforePrevious = null
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j += 1) {
      let value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (beforePrevious && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, beforePrevious[j - 2] + 1)
      current[j] = value
      if (value < rowMin) rowMin = value
    }
    if (rowMin > limit) return Infinity
    beforePrevious = previous
    previous = current
  }
  return previous[b.length] <= limit ? previous[b.length] : Infinity
}

const withinEdits = (a, b, limit) => editDistance(a, b, limit) <= limit

const searchIndex = new WeakMap()
function indexOf(product) {
  let entry = searchIndex.get(product)
  if (entry) return entry
  const sizes = [...(product.availableShirtSizes || []), ...(product.availablePantsSizes || [])].map(sizeKey)
  const spacedName = unpossess(stripDiacritics(String(product.name || '').toLowerCase())).replace(/[-_]+/g, ' ')
  // Feed and resale listings carry every body type, so theirs would make "tall jeans" match every pair.
  const rest = unpossess(stripDiacritics(`${product.brand || ''} ${product.vendor || ''} ${product.category || ''} ${product.color || ''} ${product.fitNote || ''} ${(product.dressCode || []).join(' ')} ${(product.fromFeed || (product.bodyType || []).length > 3 ? [] : product.bodyType || []).join(' ')}`.toLowerCase())).replace(/[-_]+/g, ' ')
  // Plain arrays and strings, not Sets: with tens of thousands of products the per-item
  // lookup tables are what use the memory, and these lists are only a handful of words long.
  entry = {
    spacedName,
    joinedName: spacedName.replace(/\s+/g, ''),
    nameWords: wordsOf(spacedName).map(stem),
    alsoWords: alsoCalled(spacedName),
    // Cut for plus sizes, or for big and tall: the name says so, or the sizes in stock do.
    plus: product.gender !== 'Men' && (/\b(?:curve|curvy|plus sizes?|extended sizes?)\b/.test(spacedName) || sizes.some((size) => /^(?:[0-7]x|[3-6]xl)$/.test(size)) || storeCut(product.vendor) === 'plus' || comesInPlus(product)),
    bigTall: product.gender === 'Men' && (/\b(?:tall|big)\b/.test(spacedName) || sizes.some((size) => /^(?:[3-6]xl?|x?lt|[2-5]xlt)$/.test(size)) || Boolean(storeCut(product.vendor))),
    // The brand and store names alone, so searching a brand lists that brand's items first.
    brandWords: wordsOf(stripDiacritics(`${product.brand || ''} ${product.vendor || ''}`.toLowerCase()).replace(/[-_]+/g, ' ')).map(stem),
    // Whole store and brand names, to tell when the shopper typed one ("white fox" is a store, not white + fox).
    // The same names as one word ("redone" for "Re/Done"), which is how a multi-word name travels through the search.
    brandJoined: [product.vendor, product.brand].map((name) => stripDiacritics(String(name || '').toLowerCase()).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '')).filter(Boolean),
    namedBy: [product.vendor, product.brand].map((name) => { const words = wordsOf(stripDiacritics(String(name || '').toLowerCase())).map(stem); return words.length ? ` ${words.join(' ')} ` : '' }).filter(Boolean),
    rest: ` ${wordsOf(rest).map(stem).join(' ')} `,
    joinedAll: `${spacedName} ${rest}`.replace(/\s+/g, ''),
    spacedAll: `${spacedName} ${rest}`,
  }
  searchIndex.set(product, entry)
  return entry
}

// How well one search word matches a product: 0 means not at all.
function scoreToken(entry, token, isKnownWord = false) {
  if (token === 'plussize') return entry.plus ? 2 : 0
  if (token === 'bigtall') return entry.bigTall ? 2 : 0
  // "crocs" is the brand, not croc-embossed leather.
  if (EXACT_NAMES.has(token)) return ` ${entry.spacedAll} `.includes(` ${token} `) ? 3 : 0
  const stemmed = stem(token)
  if (entry.nameWords.includes(stemmed)) return 3
  if (entry.alsoWords.includes(token)) return 2.9
  if (entry.brandWords.includes(stemmed) || entry.brandJoined.includes(token)) return 2.8
  // Run-together matches ("tshirt" in "T-Shirt", "redone" in "Re/Done") only for words long enough to be
  // unambiguous; a short word must start a word, so "him" doesn't match "Chimney" or "Whimsy".
  // An occasion is a whole word: an "officer" coat is not for the office.
  const long = token.length >= 5 && !occasionWords.has(token)
  // Three letters or fewer ("him", "tee") must be a whole word, which the word checks above already cover.
  // A real four-letter word ("case") is not the start of a name ("Casey").
  const startsWord = (text) => token.length >= 4 && !isKnownWord && !occasionWords.has(token) && ` ${text}`.includes(` ${token}`)
  if (long ? entry.joinedName.includes(token) : startsWord(entry.spacedName)) return 2.5
  if (entry.rest.includes(` ${stemmed} `) || (long ? entry.joinedAll.includes(token) : startsWord(entry.spacedAll))) return 1

  const related = synonymIndex.get(stemmed) || []
  const hasTerm = (spaced, joined, term) => (term.length >= 5 ? spaced.includes(term) || (joined !== null && joined.includes(term.replace(/\s+/g, ''))) : ` ${spaced}`.includes(` ${term}`))
  for (const term of related) {
    if (hasTerm(entry.spacedName, entry.joinedName, term)) return 1.6
  }
  for (const term of related) {
    if (hasTerm(entry.spacedAll, null, term)) return 0.7
  }

  // Typos: only for words long enough that a one- or two-letter slip is unambiguous, and never for a word the
  // catalogue really contains (a brand like "nike" must not be read as a typo of "bike").
  if (token.length >= 4 && !isKnownWord) {
    const limit = token.length >= 8 ? 2 : 1
    // A slip rarely changes the first letter: "iphone" is not a misspelled "phone".
    for (const word of entry.nameWords) if (word[0] === stemmed[0] && withinEdits(stemmed, word, limit)) return 1.3
    for (const word of entry.rest.trim().split(' ')) if (word[0] === stemmed[0] && withinEdits(stemmed, word, limit)) return 0.6
  }
  return 0
}

// The shared multi-word phrases ("wide leg", "mom jeans") get a chance to be treated as one unit.
function searchTokens(intent) {
  return unpossess(intent.text).split(/\s+/).filter((token) => token.length > 1)
}

// Products are filed under one category, but shoppers don't think that way: joggers
// filed under Activewear are still pants, and a zip hoodie filed under Activewear
// is still a sweatshirt. A product in a neighboring category counts when its own
// name uses one of the category's words ("Tapered Jogger Pant" for "pants").
// Short, ambiguous words ("short", as in short sleeve) are left out on purpose.
const categoryNeighbors = {
  Pants: ['Jeans', 'Activewear', 'Bottoms'],
  Jeans: ['Pants', 'Bottoms'],
  Knitwear: ['Activewear', 'Outerwear', 'Tops'],
  Tops: ['Knitwear', 'Activewear'],
  Outerwear: ['Activewear', 'Knitwear', 'Suits'],
  Activewear: ['Pants', 'Knitwear', 'Tops'],
  // Stores file a set under its top or its bottoms; one whose name says set or co-ord counts as a set too.
  Sets: ['Tops', 'Outerwear', 'Knitwear', 'Pants', 'Shorts', 'Skirts', 'Dresses', 'Activewear', 'Intimates', 'Swimwear'],
}

function inCategory(product, intent) {
  // "Activewear" means sportswear wherever the store filed it: see src/utils/sportswear.js.
  if (intent.garment) return garmentMatch(product, intent.garment) > 0 || shoeByName(product, intent)
  if (intent.category === 'Activewear') return isSportswear(product)
  if (!intent.category || product.category === intent.category) return true
  if (intent.category === 'Jeans' && ['Bottoms', 'Pants'].includes(product.category) && /\b(?:jeans?|jeggings?)\b/i.test(product.name)) return true
  if (intent.category === 'Pants' && product.category === 'Bottoms') return true

  if (!(categoryNeighbors[intent.category] || []).includes(product.category)) return false
  return categoryOfType(garmentType(product)) === intent.category
}

// Shoes often go by a model name ("Air Max Pulse", "Derby Shoe"), so one whose name gives no type is matched on those.
const shoeByName = (product, intent) => product.category === 'Shoes' && ['', 'shoe'].includes(garmentType(product)) && shoeTypes.some(({ query }) => query.test(intent.raw.toLowerCase())) && shoeTypeMatches(product, intent.raw)

// Asking for silver rules out items that say gold (and the reverse). An item that names no metal stays in.
function metalShadeOk(product, shade) {
  const text = ` ${normalize(`${product.color || ''} ${product.name || ''}`)} `
  if (text.includes(` ${shade} `)) return true
  return !/\b(gold|silver|bronze|copper)\b/.test(text)
}

function colorFits(product, intent) {
  const family = productColorFamily(product.color)
  if (family === intent.color) return true
  // "White/Blue Stripe" for "blue and white": led by the second color, with the first one named as well.
  return Boolean(intent.secondColor) && family === intent.secondColor && colorFamilyPatterns.some(([value, pattern]) => value === intent.color && pattern.test(normalize(`${product.color || ''} ${product.name || ''}`)))
}

function passesFilters(product, intent, { ignoreColor = false } = {}) {
  const priced = intent.maxPrice != null || intent.minPrice != null
  const { priceInclusive } = intent
  return (ignoreColor || !intent.color || colorFits(product, intent)) &&
    (ignoreColor || !intent.colorShade || metalShadeOk(product, intent.colorShade)) &&
    inCategory(product, intent) &&
    (!intent.dressCode || (product.dressCode || []).includes(intent.dressCode)) &&
    // A limit typed in dollars says nothing about a piece priced in pounds or naira.
    (!priced || isDollar(product)) &&
    (intent.maxPrice == null || product.price < intent.maxPrice || (priceInclusive && product.price === intent.maxPrice)) &&
    (intent.minPrice == null || product.price > intent.minPrice || (priceInclusive && product.price === intent.minPrice)) &&
    (!intent.size || hasSize(product, intent.size)) &&
    (!intent.gender || product.gender === intent.gender) &&
    (intent.garment || intent.category !== 'Shoes' || !intent.raw || shoeTypeMatches(product, intent.raw))
}

const FOR_BABIES = /\b(?:baby(?! milo)|babies|infants?|newborns?|toddlers?)\b/i

// Returns null when the product fails a filter or matches none of the words,
// otherwise a score (higher is better) and whether every word matched.
function scoreProduct(product, intent, tokens, options) {
  if (!passesFilters(product, intent, options)) return null

  const entry = indexOf(product)
  // "hoodie" selects the whole Knitwear category, but items literally called a
  // hoodie should come before the cardigans.
  const saysIt = intent.categoryWord && (entry.nameWords.includes(stem(intent.categoryWord)) || entry.joinedName.includes(intent.categoryWord.replace(/ /g, '')))
  let categoryBonus = intent.garment ? (garmentMatch(product, intent.garment) === 2 ? 4 : 0) + (saysIt ? 0.5 : 0) : saysIt ? 4 : 0
  // The color as typed ("navy") before its relatives (teal, cobalt).
  if (intent.colorWord && ` ${normalize(`${product.color || ''} ${product.name || ''}`)} `.replace(/[^a-z0-9]+/g, ' ').includes(` ${intent.colorWord} `)) categoryBonus += intent.colorWord.includes(' ') ? 5 : 2
  // Children's pieces come after adults' unless they were asked for.
  if (product.gender === 'Children' && !intent.gender) categoryBonus -= 3
  // "baby clothes" lists the baby sizes before the rest of the children's pieces.
  if (intent.gender === 'Children' && FOR_BABIES.test(intent.raw) && FOR_BABIES.test(entry.spacedName)) categoryBonus += 3
  // "tuxedo" lists the suits before the bow ties and shirts that go with one.
  if (/\btux(?:edo)?s?\b/.test(intent.text) && (product.tuxedo || ['tuxedo', 'suit jacket', 'suit'].includes(garmentType(product)))) categoryBonus += 4
  if (tokens.length === 0) return { score: 4 + categoryBonus, matchedAll: true }

  let total = 0
  let matched = 0
  for (const token of tokens) {
    const value = scoreToken(entry, token, Boolean(options?.knownWords?.has(token)))
    if (value > 0) { total += value; matched += 1 }
  }
  if (matched === 0) return null

  const matchedAll = matched === tokens.length
  const phrase = tokens.length > 1 && entry.spacedName.includes(tokens.join(' ')) ? 2 : 0
  return { score: total + (matchedAll ? 3 : 0) + phrase + categoryBonus, matchedAll }
}

// "Did you mean": swaps words that appear nowhere in the catalog for the closest
// word that does ("dresess" becomes "dresses"), preferring the commonest one.
const grammarWords = ['under', 'over', 'below', 'above', 'than', 'less', 'more', 'least', 'size', 'max', 'maximum', 'women', 'womens', 'men', 'mens', 'kids', 'boys', 'girls',
  // Everyday short words, so none is taken for the start of a garment ("her" is not a half-typed "herringbone").
  'her', 'hers', 'him', 'his', 'she', 'guy', 'guys', 'ladies', 'lady', 'son', 'mum', 'mom', 'dad', 'you', 'your', 'our', 'who', 'that', 'this', 'are', 'was', 'can', 'has', 'have', 'not', 'but', 'all', 'out', 'off', 'get', 'buy', 'day', 'way', 'from', 'like', 'just', 'see', 'big', 'old', 'low', 'hot', 'gift', 'gifts', 'present', 'presents', 'idea', 'ideas', 'date', 'nye', 'sale', 'cut', 'zip', 'top', 'hip', 'leg', 'fit', 'sun', 'rib', 'hem', 'bow', 'pea', 'car', 'cat', 'dog', 'fur', 'sea', 'sky', 'ski', 'spa', 'tux']
// Ordinary fashion vocabulary. These are real words wherever you search, so they are never "corrected" into something
// else just because the items on one small page happen not to use them (this once turned "leather" into "heather"
// on the resale page), and they are valid targets when someone misspells them ("leahter").
const FASHION_WORDS = ['leather', 'suede', 'satin', 'silk', 'linen', 'cotton', 'wool', 'cashmere', 'denim', 'tweed', 'boucle', 'velvet', 'corduroy', 'fleece', 'knit', 'crochet', 'lace', 'mesh', 'sequin', 'sequined', 'beaded', 'embroidered', 'ruffle', 'ruffled', 'pleated', 'cropped', 'oversized', 'relaxed', 'tailored', 'fitted', 'slim', 'straight', 'wide', 'flared', 'bootcut', 'skinny', 'sleeveless', 'strapless', 'halter', 'wrap', 'button', 'zipper', 'hooded', 'quilted', 'puffer', 'padded', 'waterproof', 'vegan', 'faux', 'shearling', 'sherpa', 'canvas', 'nylon', 'polyester', 'stretch', 'ribbed', 'cable', 'chunky', 'lightweight', 'platform', 'wedge', 'block', 'stiletto', 'kitten', 'pointed', 'ankle', 'knee', 'thigh', 'gold', 'silver', 'pearl', 'crystal', 'enamel', 'pendant', 'chain', 'charm', 'floral', 'striped', 'plaid', 'checked', 'gingham', 'leopard', 'camo', 'graphic', 'embellished', 'asymmetric', 'backless', 'bodycon', 'peplum', 'smocked', 'tiered', 'vintage', 'retro', 'classic', 'modern', 'boho', 'preppy', 'minimalist', 'streetwear', 'heather', 'herringbone', 'houndstooth', 'paisley', 'tartan', 'jacquard', 'terry', 'poplin', 'chiffon', 'organza', 'taffeta', 'jersey', 'twill', 'ripstop', 'flannel', 'gauze', 'hemp', 'bamboo', 'merino', 'alpaca', 'mohair', 'angora', 'nubuck', 'patent', 'python', 'woven', 'braided', 'tasseled', 'fringe', 'studded', 'distressed', 'washed', 'faded', 'selvedge', 'sweater', 'cardigan', 'hoodie', 'blouse', 'trousers', 'jumpsuit', 'romper', 'blazer', 'parka', 'trench', 'bomber', 'anorak', 'sandals', 'sneakers', 'loafers', 'boots', 'heels', 'bikini', 'necklace', 'earrings', 'bracelet', 'sunglasses', 'wallet', 'backpack', 'clutch',
  // Occasions, seasons and places people search by, none of which is a product word.
  'wedding', 'guest', 'party', 'evening', 'night', 'dinner', 'office', 'casual', 'summer', 'winter', 'spring', 'autumn', 'beach', 'vacation', 'holiday', 'brunch', 'interview', 'graduation', 'festival', 'gala', 'prom', 'cocktail', 'bridesmaid', 'church', 'travel', 'everyday', 'weekend', 'business', 'formal', 'occasion', 'honeymoon', 'engagement', 'funeral', 'concert', 'resort', 'cruise']
// Real words and brand names the catalogue may not have today. Changing them ("skims" to "skies", "tiara" to "tara") would
// show something nobody asked for; left alone, the page says honestly that there is no match.
const REAL_WORDS = ['ripped', 'distressed', 'destroyed', 'sparkly', 'glitter', 'tiara', 'barrette', 'towel', 'poster', 'kurta', 'kurti', 'abaya', 'easter', 'christmas', 'halloween', 'thanksgiving', 'hanukkah', 'costume', 'gal', 'pin', 'girly', 'forty', 'shower', 'waterproof', 'hawaiian', 'animal', 'sustainable', 'maternity', 'nursing', 'infant', 'newborn', 'toddler', 'baby', 'babies', 'hiking', 'camping', 'kimono', 'umbrella', 'cufflinks', 'comfy', 'comfortable', 'loungewear', 'shapewear', 'uneck', 'vneck', 'plussize', 'bigtall',
  'skims', 'spanx', 'shein', 'asos', 'arket', 'sezane', 'vince', 'sandro', 'maje', 'cartier', 'tiffany', 'rolex', 'pandora', 'swarovski', 'birkenstock', 'patagonia', 'columbia', 'carhartt', 'dickies', 'timberland', 'clarks', 'aldo', 'guess', 'fossil', 'puma', 'fila', 'hoka', 'asics', 'aritzia', 'abercrombie', 'hollister', 'aeropostale', 'express', 'vuori', 'alo', 'topshop', 'boohoo', 'jacquemus', 'ganni', 'theory', 'khaite', 'toteme', 'longchamp', 'telfar', 'oakley', 'lacoste', 'champion', 'supreme', 'wrangler', 'diesel', 'torrid', 'cider', 'temu', 'target', 'walmart', 'amazon']
// Common misspellings that a one-letter check misses, or that happen to appear in some product's name.
const TYPOS = { blak: 'black', blck: 'black', balck: 'black', wite: 'white', whte: 'white', gery: 'grey', slik: 'silk', bage: 'beige', kaki: 'khaki', dres: 'dress', drees: 'dress', sandles: 'sandals', sandle: 'sandal', snikers: 'sneakers', sneeker: 'sneaker', sneekers: 'sneakers', neckless: 'necklace', necklesses: 'necklaces', erings: 'earrings', earing: 'earring', cashmear: 'cashmere', kashmir: 'cashmere', cashmire: 'cashmere', pijama: 'pajamas', pijamas: 'pajamas', pajammas: 'pajamas', pjamas: 'pajamas', accessorys: 'accessories', rebook: 'reebok', rebok: 'reebok', scarfs: 'scarves', cheenos: 'chinos', sequence: 'sequins', lepoard: 'leopard', leapord: 'leopard', bathingsuit: 'swimsuit', jewlry: 'jewelry', jewlery: 'jewelry', tshrt: 'tshirt', trowsers: 'trousers' }
const knownWords = new Set([
  ...grammarWords,
  ...REAL_WORDS,
  ...FASHION_WORDS,
  // "outfits?" stands for both "outfit" and "outfits".
  ...stopwordList.flatMap((word) => (word.includes('?') ? [word.replace('?', ''), word.replace(/.\?/, '')] : [word])),
  ...Object.values(rawCategoryAliases).flat(),
  ...Object.values(rawDressCodeAliases).flat().flatMap((phrase) => phrase.split(' ')),
  ...shoppingColors.flatMap((color) => color.aliases.flatMap((alias) => alias.split(/[ -]/))),
  ...KNOWN_BRANDS.flatMap((name) => name.split(' ')), ...EXACT_NAMES,
].map((word) => stripSeparators(word.toLowerCase())))

const garmentWords = new Set(Object.values(rawCategoryAliases).flat())
const startedWords = new Set([...garmentWords, ...FASHION_WORDS, ...shoppingColors.map((color) => color.value)])

const vocabularyCache = new WeakMap()
function vocabularyOf(products) {
  let vocabulary = vocabularyCache.get(products)
  if (vocabulary) return vocabulary
  vocabulary = new Map()
  // The words the search itself understands (categories, colors) are valid
  // corrections too, even when no product name happens to spell them that way.
  for (const word of knownWords) if (word.length >= 4) vocabulary.set(word, 500)
  for (const product of products) {
    // Store and brand names count as real words too, so a correctly spelled "brioni"
    // is not "corrected" into the unrelated "brion".
    const text = `${product.name || ''} ${product.vendor || ''} ${product.brand || ''}`
    for (const word of wordsOf(stripDiacritics(text.toLowerCase()))) {
      if (word.length >= 3) vocabulary.set(word, (vocabulary.get(word) || 0) + 1)
    }
  }
  // First words of the bigger stores and brands, so a half-typed "adi" or "ree" is completed like a half-typed garment.
  const brands = new Map()
  for (const product of products) {
    for (const name of new Set([product.vendor, product.brand])) {
      const [word] = wordsOf(stripDiacritics(String(name || '').toLowerCase()))
      if (word?.length >= 4 && !knownWords.has(word)) brands.set(word, (brands.get(word) || 0) + 1)
    }
  }
  vocabulary.brands = [...brands].filter(([, count]) => count >= 20).map(([word]) => word)
  vocabularyCache.set(products, vocabulary)
  return vocabulary
}

// Every word anywhere in the catalogue. The shoe, jewelry and resale pages only search their own slice, but a word
// that exists elsewhere in the catalogue ("rugby", "cargo") is still a real word and must not be "corrected" into
// a look-alike that happens to be on that page ("ruby", "caro").
const catalogueWords = new Map()
const registeredCatalogues = new WeakSet()
export function registerCatalogWords(products) {
  if (!Array.isArray(products) || registeredCatalogues.has(products)) return
  registeredCatalogues.add(products)
  for (const product of products) {
    const text = `${product.name || ''} ${product.vendor || ''} ${product.brand || ''}`
    for (const word of wordsOf(stripDiacritics(text.toLowerCase()))) if (word.length >= 3) catalogueWords.set(word, (catalogueWords.get(word) || 0) + 1)
  }
}

function correctQuery(products, query) {
  const vocabulary = vocabularyOf(products)
  let changed = false
  const corrected = stripDiacritics(query.toLowerCase()).split(/(\s+)/).map((part) => {
    const word = part.replace(/[^a-z']/g, '')
    // Short words are too ambiguous to guess at ("tote" is not a typo of "tone"), so only 5+ letter words are corrected,
    // apart from a four-letter word one slip from a garment ("jens").
    // A half-typed one ("neckl", "jea") is completed.
    if (word.length < 3 || part !== word || /\d/.test(part)) return part
    if (Object.hasOwn(TYPOS, word)) { changed = true; return TYPOS[word] }
    const plain = stripSeparators(word).replace(/'/g, '')
    // Three letters that hardly any name uses ("boo", "lea") are the start of a word, not a word.
    const halfTyped = plain.length === 3 && !knownWords.has(plain) && Math.max(vocabulary.get(plain) || 0, catalogueWords.get(plain) || 0) <= 5
    if (!halfTyped && (vocabulary.has(plain) || vocabulary.has(stem(plain)) || knownWords.has(plain) || knownWords.has(stem(plain)) || catalogueWords.has(plain) || catalogueWords.has(stem(plain)))) return part

    const started = [...startedWords, ...vocabulary.brands].filter((candidate) => candidate.startsWith(plain)).sort((a, b) => (vocabulary.get(b) || 0) - (vocabulary.get(a) || 0))[0]
    if (started) { changed = true; return started }
    if (plain.length < 4) return part

    const limit = plain.length >= 10 ? 2 : 1
    let best = null
    for (const [candidate, count] of vocabulary) {
      // Typos rarely change the first letter, so a candidate must share it.
      if (candidate.length < 4 || candidate[0] !== plain[0] || (plain.length < 5 && !garmentWords.has(candidate))) continue
      const distance = editDistance(plain, candidate, limit)
      if (distance === Infinity) continue
      if (!best || distance < best.distance || (distance === best.distance && count > best.count)) best = { candidate, count, distance }
    }
    if (best) { changed = true; return best.candidate }
    return part
  }).join('')
  return { query: changed ? corrected : query, changed }
}

export function productMatchesIntent(product, intent) {
  return scoreProduct(product, intent, searchTokens(intent)) !== null
}

// A Google-style search over the catalog. Tries the strict reading first (every
// word matches); if that finds nothing it loosens the search step by step and
// says what it dropped, rather than showing an empty page.
export function searchCatalog(products, rawQuery) {
  const core = searchCore(products, rawQuery)
  if (core.correctedQuery) core.correctedQuery = readable(core.correctedQuery)
  if (core.relaxed) core.relaxed = { dropped: core.relaxed.dropped.map(readable) }

  // Typing a product's own name must always find it, even when a word in the name ("khaki", "shirt jacket") is
  // filed differently by the store and would otherwise be filtered out. Those exact-name items go first.
  const nameWords = wordsOf(stripDiacritics(String(rawQuery || '').toLowerCase())).map(stem)
  if (nameWords.length >= 2) {
    const phrase = ` ${nameWords.join(' ')} `
    // A search for a kind of garment ("trench coat") is not a product name, so a "Trench Coat Khaki" skirt isn't pinned.
    const { garment, gender } = core.intent
    const pinned = products.filter((product) => {
      const name = ` ${indexOf(product).nameWords.join(' ')} `
      return name.includes(phrase) && (name === phrase || ((!garment || garmentMatch(product, garment) > 0) && (gender || product.gender !== 'Children')))
    })
    if (pinned.length > 0) {
      const seen = new Set(pinned)
      return { ...core, results: [...pinned, ...core.results.filter((product) => !seen.has(product))], relaxed: null, partial: false }
    }
  }
  return core
}

// Store and brand names of two or more words ("White Fox", "Rowing Blazers", "Marine Layer") that real shoppers type whole.
// Read word by word, "white fox" is the color white and "blazers" is a garment, which filters the store's own pieces
// out. So a name found whole in the query is kept as one unit and its words are not read as colors or categories.
const brandNameCache = new WeakMap()
function brandNames(products) {
  let names = brandNameCache.get(products)
  if (names) return names
  const counts = new Map()
  for (const product of products) {
    for (const name of [product.vendor, product.brand]) {
      const words = stripDiacritics(String(name || '').toLowerCase()).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean)
      if (words.length < 2 || words.some((word) => /\d/.test(word))) continue
      const key = words.join(' ')
      // "H&M" and "Re/Done" are one word to a shopper, so they count however few pieces there are.
      counts.set(key, (counts.get(key) || 0) + (/\s/.test(String(name).trim()) ? 1 : 15))
    }
  }
  names = [...new Set([...[...counts].filter(([, count]) => count >= 15).map(([key]) => key), ...KNOWN_BRANDS])].map((key) => ({ words: key.split(' '), joined: key.replace(/ /g, '') }))
    .map((name) => ({ ...name, pattern: new RegExp(`(?<![a-z0-9])${name.words.join('[^a-z0-9]+')}(?![a-z0-9])`) }))
    .sort((a, b) => b.words.length - a.words.length)
  brandNameCache.set(products, names)
  return names
}

function maskBrandNames(products, text) {
  let masked = stripDiacritics(text.toLowerCase()).replace(/['’]/g, '')
  const restore = []
  for (const name of brandNames(products)) {
    if (name.pattern.test(masked)) { masked = masked.replace(name.pattern, name.joined); restore.push(name) }
  }
  return { masked, names: restore.map((name) => name.joined), restore: (value) => restore.reduce((out, name) => out.replace(name.joined, name.words.join(' ')), value) }
}

const DRESSY = { 'Black Tie': 'formal', 'Formal Attire': 'formal', 'Semi-Formal': 'formal', 'Cocktail Dress': 'party' }

function searchCore(products, rawQuery) {
  // "tuxedo asap" or "dress for tonight": the urgency isn't a product word, so it is dropped.
  const { query, changed } = correctQuery(products, tidyQuery(withoutUrgency(rawQuery) || rawQuery || ''))
  const correctedQuery = changed ? query : null
  const { masked, names, restore } = maskBrandNames(products, query)
  const intent = parseShoppingIntent(masked)
  const tokens = searchTokens(intent)
  intent.text = restore(intent.text)

  // Words the catalogue really contains (names, brands, stores) are matched exactly, with no typo guessing.
  const vocabulary = vocabularyOf(products)
  const realWords = new Set(tokens.filter((token) => names.includes(token) || knownWords.has(token) || vocabulary.has(token) || vocabulary.has(stem(token))))
  // Typing a store's or brand's whole name ("white fox", "good american") ranks that store's pieces first.
  const queryPhrase = ` ${wordsOf(stripDiacritics(query.toLowerCase())).map(stem).join(' ')} `
  const scored = []
  for (const product of products) {
    const result = scoreProduct(product, intent, tokens, { knownWords: realWords })
    if (result) {
      const byName = indexOf(product).namedBy.some((name) => queryPhrase.includes(name))
      scored.push({ product, ...result, score: result.score + (byName ? 5 : 0) })
    }
  }

  const cost = (product) => (intent.order === 'high' ? -1 : 1) * roughUsd(product)
  const forChildren = (product) => Number(product.gender === 'Children' && !intent.gender)
  // "cheap" and "expensive" order the matches by price; otherwise the closest match comes first.
  const byScore = (a, b) => (intent.order ? forChildren(a.product) - forChildren(b.product) || cost(a.product) - cost(b.product) : b.score - a.score)
  const everyWord = scored.filter((item) => item.matchedAll)
  const strict = tokens.length > 1 && everyWord.length > 0 ? everyWord : scored
  // Nothing in both colors ("red and black flannel"): the first color with the rest of the words, and say what was dropped.
  if (intent.secondColor && everyWord.length === 0) {
    const others = tokens.filter((token) => !intent.secondColorWord.split(' ').includes(token))
    const oneColor = products.map((product) => ({ product, ...scoreProduct(product, intent, others, { knownWords: realWords }) })).filter((item) => item.matchedAll)
    if (oneColor.length > 0) return { intent, correctedQuery, results: oneColor.sort(byScore).map((item) => item.product), relaxed: { dropped: [intent.secondColorWord] }, partial: false }
  }
  // When no shop category was recognised, the words are what the shopper wants ("purple tuxedo size 9" means tuxedos),
  // so the size gives way first, then the color, and only then the word itself (or when fewer than three pieces say it). Price limits always stay.
  const keepingWords = () => {
    if (intent.category || tokens.length === 0) return null
    const tries = [['size'], ['color'], ['size', 'color']].filter((keys) => keys.every((key) => intent[key]))
    for (const keys of tries) {
      const looser = { ...intent, ...Object.fromEntries(keys.map((key) => [key, ''])), ...(keys.includes('color') ? { colorWord: '' } : {}) }
      const found = products.map((product) => ({ product, ...scoreProduct(product, looser, tokens, { knownWords: realWords }) })).filter((item) => item.matchedAll).sort(byScore)
      if (found.length > 2) return { intent: looser, results: found.map((item) => item.product), dropped: keys.map((key) => (key === 'size' ? `size ${intent.size.toUpperCase()}` : intent.colorWord || intent.color)) }
    }
    return null
  }
  // A specific search with only a few exact matches ("plus size jeans" finds 2) keeps those first and then adds the
  // closest others, so a precise search is still precise but never leaves the shopper with a near-empty page.
  const hasFilters = Boolean(intent.color || intent.garment || intent.category || intent.dressCode || intent.maxPrice != null || intent.minPrice != null || intent.size || intent.gender)
  if (strict.length > 0 && strict.length < 5 && (scored.length > strict.length || hasFilters)) {
    const seen = new Set(strict.map((item) => item.product))
    const partialMatches = scored.filter((item) => !seen.has(item.product)).sort(byScore)
    partialMatches.forEach((item) => seen.add(item.product))
    // Pieces that pass every filter (size, price, category...) but don't mention the word come last.
    const sameWords = keepingWords()?.results.filter((product) => !seen.has(product))
    // Few stores say "black tie", so the dressiest of the same garment follow the ones that do.
    const dressy = DRESSY[intent.dressCode] && (intent.garment || intent.category)
      ? products.map((product) => ({ product, ...scoreProduct(product, { ...intent, dressCode: '' }, [...tokens, DRESSY[intent.dressCode]], { knownWords: realWords }) })).filter((item) => item.matchedAll && !seen.has(item.product)).sort(byScore).map((item) => item.product) : []
    const filterOnly = dressy.length > 0 ? dressy : sameWords?.length > 2 ? sameWords : hasFilters ? products.filter((product) => !seen.has(product) && passesFilters(product, intent)) : []
    if (partialMatches.length + filterOnly.length > 0) {
      return { intent, correctedQuery, results: [...strict.sort(byScore), ...partialMatches].map((item) => item.product).concat(filterOnly), relaxed: null, ...(strict === scored && tokens.length > 1 ? { partial: true } : { partial: false, exactCount: strict.length }) }
    }
  }
  if (strict.length > 0) {
    return { intent, correctedQuery, results: strict.sort(byScore).map((item) => item.product), relaxed: null, partial: strict === scored && tokens.length > 1 }
  }

  // Loosening only makes sense when something besides the unmatched words is
  // left to search on. Otherwise "dropping the word" would just list everything.
  const hasOtherFilters = Boolean(intent.color || intent.garment || intent.category || intent.dressCode || intent.maxPrice != null || intent.minPrice != null || intent.size || intent.gender)
  if (tokens.length > 0 && hasOtherFilters) {
    const closest = keepingWords()
    if (closest) return { intent: closest.intent, correctedQuery, results: closest.results, relaxed: { dropped: closest.dropped }, partial: false }
    const withoutWords = products.filter((product) => passesFilters(product, intent))
    if (withoutWords.length > 0) return { intent, correctedQuery, results: withoutWords, relaxed: { dropped: [intent.text] }, partial: false }

    if (intent.color) {
      const withoutColor = products.filter((product) => passesFilters(product, intent, { ignoreColor: true }))
      if (withoutColor.length > 0) return { intent, correctedQuery, results: withoutColor, relaxed: { dropped: [intent.text, intent.color] }, partial: false }
    }
  }
  // No store lists that size in stock: show the pieces anyway and say the size was dropped.
  if (intent.size) {
    const { size, ...others } = intent
    const anySize = products.map((product) => ({ product, ...scoreProduct(product, others, tokens, { knownWords: realWords }) })).filter((item) => item.matchedAll)
    if (anySize.length > 0) return { intent: { ...others, size: '' }, correctedQuery, results: anySize.sort(byScore).map((item) => item.product), relaxed: { dropped: [`size ${size.toUpperCase()}`] }, partial: false }
  }
  // The garment exists but not in that color ("pink boots"): show it in its other colors and say so.
  if (intent.color && intent.category) {
    for (const keys of [['color'], ['size', 'color']]) {
      const looser = { ...intent, colorWord: '', ...Object.fromEntries(keys.map((key) => [key, ''])) }
      const otherColors = products.map((product) => ({ product, ...scoreProduct(product, looser, tokens, { knownWords: realWords }) })).filter((item) => item.matchedAll)
      if (otherColors.length > 0) {
        const dropped = keys.filter((key) => intent[key]).map((key) => (key === 'size' ? `size ${intent.size.toUpperCase()}` : intent.colorWord || intent.color))
        return { intent: looser, correctedQuery, results: otherColors.sort(byScore).map((item) => item.product), relaxed: { dropped }, partial: false }
      }
    }
  }

  return { intent, correctedQuery, results: [], relaxed: null, partial: false }
}

// ---------------------------------------------------------------------------
// Live web listings
//
// Google Shopping returns whatever it likes for a query, so "grey henley" can come
// back with olive and black ones. These checks keep only the listings that fit the
// words that were actually typed: right color, right garment, right gender, right price.
// Titles often leave the color out, so a listing that names no color is kept but marked,
// and ones that confirm the searched color come first.
// ---------------------------------------------------------------------------
const colorFamilyPatterns = shoppingColors.map(({ value, aliases }) => [
  value,
  new RegExp(`\\b(${aliases.map((alias) => escapeRegExp(stripSeparators(alias.toLowerCase()))).join('|')})\\b`),
])

function titleHasWord(title, words, token) {
  const stemmed = stem(token)
  if (words.has(stemmed) || title.includes(token)) return true
  for (const term of synonymIndex.get(stemmed) || []) {
    if (title.includes(term) || title.includes(term.replace(/\s+/g, ''))) return true
  }
  if (token.length >= 5) {
    const limit = token.length >= 8 ? 2 : 1
    for (const word of words) if (withinEdits(stemmed, word, limit)) return true
  }
  return false
}

export function filterWebResults(results, intent) {
  const tokens = searchTokens(intent)
  const confirmsColor = (result) => {
    if (!intent.color) return true
    const title = normalize(String(result.title || ''))
    return colorFamilyPatterns.some(([value, pattern]) => value === intent.color && pattern.test(title))
  }

  const kept = results.filter((result) => {
    const title = normalize(String(result.title || ''))
    const words = new Set(wordsOf(stripDiacritics(String(result.title || '').toLowerCase()).replace(/[-_]+/g, ' ')).map(stem))
    for (const word of wordsOf(title)) words.add(stem(word))

    if (intent.color) {
      const mentioned = colorFamilyPatterns.filter(([, pattern]) => pattern.test(title)).map(([value]) => value)
      if (mentioned.length > 0 && !mentioned.includes(intent.color)) return false
    }
    if (intent.gender === 'Women' && /\bmen'?s?\b/.test(title) && !/\bwomen/.test(title)) return false
    if (intent.gender === 'Men' && /\bwomen/.test(title)) return false
    if (result.price != null && intent.maxPrice != null && result.price > intent.maxPrice) return false
    if (result.price != null && intent.minPrice != null && result.price < intent.minPrice) return false

    if (intent.garment && !isType(garmentIn(result.title || '')?.type, intent.garment) && !words.has(stem(intent.categoryWord))) return false
    if (tokens.length > 0) return tokens.some((token) => titleHasWord(title, words, token))
    if (intent.category && !intent.garment) return categoryAliases[intent.category].some((alias) => words.has(stem(alias)) || title.includes(alias))
    return true
  })

  return kept
    .map((result) => ({ ...result, colorConfirmed: confirmsColor(result) }))
    .sort((a, b) => Number(b.colorConfirmed) - Number(a.colorConfirmed))
}

// Words kept in one piece while searching, written the way people read them.
const READABLE = [[/\bplussize\b/g, 'plus size'], [/\bbigtall\b/g, 'big and tall'], [/\b([uv])neck\b/g, '$1-neck'], [/\bh m\b/g, 'h&m']]
const readable = (text) => READABLE.reduce((out, [from, to]) => out.replace(from, to), text)

export function intentLabels(intent) {
  return [
    intent.color && `${intent.color[0].toUpperCase()}${intent.color.slice(1)}`,
    intent.garment ? intent.categoryWord[0].toUpperCase() + intent.categoryWord.slice(1) : intent.category,
    intent.dressCode,
    ...(intent.aboutPrice ? [`Around $${intent.aboutPrice}`]
      : intent.minPrice != null && intent.maxPrice != null ? [`$${intent.minPrice} to $${intent.maxPrice}`]
        : [intent.maxPrice != null && `${intent.priceInclusive ? 'Up to' : 'Under'} $${intent.maxPrice}`, intent.minPrice != null && `${intent.priceInclusive ? 'From' : 'Above'} $${intent.minPrice}`]),
    intent.order && (intent.order === 'low' ? 'Lowest price first' : 'Highest price first'),
    intent.size && `Size ${intent.size.toUpperCase()}`,
    intent.gender,
    intent.text && `“${readable(intent.text)}”`,
  ].filter(Boolean)
}
