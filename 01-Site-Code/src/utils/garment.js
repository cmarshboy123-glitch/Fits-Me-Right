// What a piece actually is, read from its own name. Stores' categories are often wrong: a dress sold "with scarf" was
// filed under Accessories, a romper with a "ring detail" under Jewelry, sweatpants under Knitwear. In a product name the
// garment is the last garment word ("Ring Detail Romper" is a romper, "Dress Shirt" a shirt), so that word decides.

// [type, words, category, broader types it also counts as]. Earlier rows win where two match at the same place.
const TYPES = [
  // Shoes
  ['sneaker', 'sneakers?|trainers?|runners?|(?:running|tennis|training|gym) shoes?', 'Shoes', ['shoe']],
  ['rain boot', 'rain ?boots?|wellies', 'Shoes', ['boot', 'shoe']],
  ['ankle boot', 'ankle (?:boots?|booties?)|booties?|chelsea boots?|chukkas?', 'Shoes', ['boot', 'shoe']],
  ['boot', 'boots?', 'Shoes', ['shoe']],
  ['loafer', 'loafers?|moccasins?', 'Shoes', ['shoe']],
  ['sandal', 'sandals?|flip flops?|espadrilles?', 'Shoes', ['shoe']],
  ['heel', 'heels?|pumps?|stilettos?|slingbacks?', 'Shoes', ['shoe']],
  ['slipper', 'slippers?', 'Shoes', ['shoe']],
  ['slide', 'slides?(?: sandals?)?', 'Shoes', ['sandal', 'shoe']],
  ['dress shoe', 'dress shoes?|formal shoes?|monk ?straps?', 'Shoes', ['shoe']],
  ['clog', 'clogs?', 'Shoes', ['shoe', 'mule']],
  ['mule', 'mules?', 'Shoes', ['shoe']],
  ['flat', 'flats|(?:ballet|ox\\w*ord) flats?|mary janes?', 'Shoes', ['shoe']],
  ['shoe', 'shoes?|footwear|slip ons?', 'Shoes', []],
  // Swimwear and underwear
  ['swim trunks', 'swim (?:trunks?|shorts?)|boardshorts?|board shorts?|swimming trunks?', 'Swimwear', ['swimwear']],
  ['bikini', 'bikini (?:tops?|bottoms?|sets?)|bikinis?|swim (?:tops?|bottoms?)|triangle tops?', 'Swimwear', ['swimwear', 'swimsuit']],
  ['swimsuit', 'swimsuits?|swim ?suits?|bathing suits?|one pieces?(?! (?:pajama|set))', 'Swimwear', ['swimwear']],
  ['swimwear', 'swimwear|cover ?ups?|sarongs?|rash ?guards?', 'Swimwear', []],
  ['sports bra', 'sports? bras?', 'Activewear', ['bra']],
  ['bra', 'bras?|bralettes?', 'Intimates', ['underwear']],
  ['boxers', 'boxer briefs?|boxers?|trunks?', 'Intimates', ['underwear', 'briefs']],
  ['briefs', 'briefs?|underwear|thongs?|panty|panties|undies|hipsters?|boyshorts?', 'Intimates', ['underwear']],
  ['lingerie', 'lingerie|garters?|chemises?', 'Intimates', ['underwear']],
  // Jewelry
  ['necklace', 'necklaces?|chokers?|lariats?|pendants?', 'Jewelry', []],
  ['earrings', 'earrings?|hoops|studs|ear cuffs?|huggies', 'Jewelry', []],
  ['bracelet', 'bracelets?|bangles?|anklets?', 'Jewelry', []],
  ['watch', 'watch|watches', 'Jewelry', []],
  ['ring', 'rings?', 'Jewelry', []],
  // Bags and accessories
  ['tote', 'tote bags?|totes?', 'Accessories', ['bag']],
  ['backpack', 'backpacks?|rucksacks?', 'Accessories', ['bag']],
  ['clutch', 'clutch(?:es)?', 'Accessories', ['bag']],
  ['crossbody', 'cross ?bod(?:y|ies)(?: bags?)?', 'Accessories', ['bag']],
  ['belt bag', 'belt bags?|fanny packs?|sling bags?', 'Accessories', ['bag']],
  ['bag', 'bags?|handbags?|purses?|satchels?|duffels?|duffles?|hobos?', 'Accessories', []],
  ['wallet', 'wallets?|card ?holders?|card cases?|coin purses?', 'Accessories', []],
  ['pouch', 'pouch(?:es)?|(?:phone|laptop|airpods?|glasses|travel) cases?', 'Accessories', []],
  ['belt', 'belts?', 'Accessories', []],
  ['beanie', 'beanies?|watch caps?', 'Accessories', ['hat']],
  ['cap', 'caps?|snapbacks?|trucker hats?|(?:59|39|9)fifty', 'Accessories', ['hat']],
  ['hat', 'hats?|fedoras?|berets?|visors?|balaclavas?', 'Accessories', []],
  ['scarf', 'scarf|scarves|bandanas?|shawls?', 'Accessories', []],
  ['gloves', 'gloves?|mittens?', 'Accessories', []],
  ['sunglasses', 'sunglasses|eyeglasses|shades(?! of)', 'Accessories', []],
  ['socks', 'socks?', 'Accessories', []],
  ['tights', 'tights|hosiery|stockings?', 'Accessories', []],
  ['tie', 'ties|neckties?|(?:silk|knit|wool|skinny|striped|satin) tie|bow ?ties?|cummerbunds?|pocket squares?', 'Accessories', []],
  ['hair accessory', 'headbands?|scrunchies?|barrettes?|(?:hair|claw|hat) clips?|hair ties?', 'Accessories', []],
  ['charm', '(?:shoe|bag|boot) charms?(?: sets?)?|dangles?|key ?chains?|key ?rings?|keyrings?|lanyards?', 'Accessories', []],
  ['home', 'dish|mugs?|towels?|blankets?|candles?|posters?|stickers?|ornaments?|pillows?|water bottles?|umbrellas?|rugs?|(?:dog|pet) \\w+', 'Accessories', []],
  // One-piece clothes
  ['jumpsuit', 'jump ?suits?|catsuits?|unitards?', 'Dresses', []],
  ['romper', 'rompers?|playsuits?', 'Dresses', []],
  ['overalls', 'overalls?|shortalls?|dungarees?|coveralls?', null, []],
  ['bodysuit', 'body ?suits?', 'Tops', []],
  ['gown', 'gowns?', 'Dresses', ['dress']],
  ['slip dress', 'slip dress(?:es)?|slips?', 'Dresses', ['dress']],
  ['dress', 'dress(?:es)?|(?:sun|mini|shirt|sweater)dress(?:es)?', 'Dresses', []],
  // Tailoring and outerwear
  ['tuxedo', 'tuxedos?|tuxes', 'Suits', ['suit']],
  ['suit jacket', 'suit jackets?|(?:suit|tuxedo) blazers?', 'Suits', ['blazer', 'jacket', 'suit']],
  ['suit trousers', 'suit (?:pants?|trousers?)', 'Suits', ['pants', 'suit']],
  ['tracksuit', 'track ?suits?(?: (?:jackets?|pants?|tops?))?|sweat ?suits?', 'Activewear', []],
  ['suit', 'suits?|pant ?suits?', 'Suits', []],
  ['blazer', 'blazers?|sports? (?:coats?|jackets?)', 'Outerwear', ['jacket']],
  ['rain jacket', 'rain ?coats?|rain (?:jackets?|shells?)|anoraks?|windbreakers?', 'Outerwear', ['jacket', 'coat']],
  ['trench', 'trench coats?|trench|trenches', 'Outerwear', ['coat', 'jacket']],
  ['puffer', 'puffer (?:coats?|jackets?|vests?)|puffers?|(?:down|padded) (?:coats?|jackets?)', 'Outerwear', ['coat', 'jacket']],
  ['parka', 'parkas?', 'Outerwear', ['coat', 'jacket']],
  ['peacoat', 'pea ?coats?|overcoats?|top ?coats?', 'Outerwear', ['coat']],
  ['coat', 'coats?', 'Outerwear', []],
  ['vest', 'sweater vests?|vests?|waistcoats?|gilets?', null, []],
  ['jacket', 'jackets?|bombers?|truckers?|shackets?|blousons?', 'Outerwear', []],
  // Knitwear and sweats
  ['cardigan', 'cardigans?|cardis?', 'Knitwear', ['sweater']],
  ['hoodie', 'hoodies?|hoody|hooded sweatshirts?|zip hoods?', 'Knitwear', ['sweatshirt']],
  ['sweatshirt', 'sweatshirts?|(?:quarter|half|1/4) zips?|pullover crews?', 'Knitwear', []],
  ['turtleneck', 'turtlenecks?|mock ?necks?|roll ?necks?', null, ['sweater']],
  ['sweater', 'sweaters?|jumpers?|pullovers?|knitwear', 'Knitwear', []],
  // Bottoms
  ['jeans', 'jeans?|jeggings?', 'Jeans', []],
  ['leggings', 'leggings?', 'Activewear', []],
  ['joggers', 'joggers?|sweat ?pants?|track ?pants?|jogger pants?|sweats', 'Pants', ['pants']],
  ['chinos', 'chinos?(?: pants?| trousers?)?|khakis', 'Pants', ['pants']],
  ['trousers', 'trousers?|slacks|(?:dress|tailored|suiting) pants?', 'Pants', ['pants']],
  ['pants', 'pants?|culottes?|capris?', 'Pants', []],
  ['shorts', 'shorts|hot ?pants|jorts?|(?:\\w+ )?short', 'Shorts', []],
  ['skirt', 'skirts?|skorts?', 'Skirts', []],
  // Tops
  ['pajamas', '(?:pajama|pj) (?:sets?|pants?|shirts?|tops?|shorts?|bottoms?)|pajamas?|pyjamas?|pjs?|nightgowns?|nightshirts?|sleep (?:shirts?|sets?|pants?|shorts?)|robes?', null, []],
  ['overshirt', 'over ?shirts?|shirt jackets?', null, ['shirt', 'jacket']],
  ['t-shirt', 't ?shirts?|tshirts?|tees?', 'Tops', ['shirt', 'top']],
  ['polo', 'polo shirts?|polos?', 'Tops', ['shirt', 'top']],
  ['blouse', 'blouses?', 'Tops', ['shirt', 'top']],
  ['dress shirt', 'dress shirts?', 'Tops', ['shirt', 'top']],
  ['shirt', 'shirts?|button (?:downs?|ups?)|henleys?|shirting', 'Tops', ['top']],
  ['tank', 'tank tops?|tanks?|camis?|camisoles?', 'Tops', ['top']],
  ['corset', 'corsets?(?: tops?)?|bustiers?(?: tops?)?', 'Tops', ['top']],
  ['top', 'tops?|tunics?|halters?', 'Tops', []],
  ['set', 'matching sets?|co ?ords?|two pieces?|sets?', 'Sets', []],
]
const INFO = new Map(TYPES.map(([type, , category, broader]) => [type, { category, broader }]))
// One pattern per type, longest reading first at each place in the name.
const PATTERNS = TYPES.map(([type, words]) => [type, new RegExp(`(?<![a-z0-9])(?:${words})(?![a-z0-9])`, 'g')])

// Phrases where a garment word describes a detail, not the piece.
const DETAILS = /\b(?:cap|bell|puff|tee|short|long|3\/4|half|three quarter)[ -]?sleeves?d?\b|\b(?:high|mid|low|hi|lo)[ -]tops?\b|\btop[ -]?(?:handle|stitch(?:ed)?|zip)\b|\bbelt(?:ed)? loops?\b|\bboot ?cut\b|\bstudio\b|\bflat[ -]front\b|\btie[ -](?:front|back|neck|waist|side|dye|dyed)\b|\bpolo (?:club|bear|ralph)\b|\bo[ -]ring\b|\bheel tabs?\b|\b(?:block|kitten|high|low|stiletto|flared|wedge|platform) heel(?:ed)? (?=\w)|\bring (?:detail|spun|hardware)\b|\b(?:tank|cap) (?:strap|toe)\b|\bsuit yourself\b|\bset (?:of|short)\b|\bshort (?=(?:sleeve|sleeved|deep|[a-z]+ (?:slip|dress|skirt|gown|jacket|coat|boot|heel|necklace)))/g

const clean = (text) => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']s\b/g, 's').replace(/[’'"”]/g, '')
// The garment is named before the color ("Sneaker - Red"), what it comes with ("Dress With Belt") and what it is in.
const parts = (text) => clean(text).split(/ [-–—~|/+]+ | -- |[(),:]| (?:with|w\/|in|for|from|featuring|over|under|by|x) /)

function lastType(part) {
  const text = part.replace(DETAILS, ' ').replace(/[-_/]+/g, ' ').replace(/\s+/g, ' ')
  let best = null
  for (const [type, pattern] of PATTERNS) {
    pattern.lastIndex = 0
    for (let found = pattern.exec(text); found; found = pattern.exec(text)) {
      const end = found.index + found[0].length
      // The word that ends last wins; at the same end, the longer phrase ("tank top" over "top").
      if (!best || end > best.end || (end === best.end && found.index < best.start)) best = { type, start: found.index, end, words: found[0], before: best }
    }
  }
  return best
}

const isExtra = (type) => ['Jewelry', 'Accessories', 'Shoes', 'Intimates', 'Swimwear'].includes(INFO.get(type)?.category)

// The garment a name or a search describes, as { type, words }, or null when it doesn't say.
export function garmentIn(text) {
  const found = readGarment(text)
  // "High Rise Skinny Boot" and "The Mid Rise Dazzler Flood - Hoop Earrings" are jeans named after their cut: only trousers have a rise.
  if (found && ['Shoes', 'Jewelry'].includes(categoryOfType(found.type)) && /\b(?:high|mid|low)[ -]rise\b/i.test(text)) return { type: /leather/i.test(text) ? 'pants' : 'jeans', words: found.words }
  // Bikinis sold by the pack are underwear.
  if (found?.type === 'bikini' && /\b\d+[ -]?pack\b/i.test(text)) return { type: 'briefs', words: found.words }
  // "Women's Alta High Top" is a sneaker, not a top.
  if (!found && /\bhi(?:gh)?[ -]tops?\b/i.test(text)) return { type: 'sneaker', words: 'high top' }
  return found
}

function readGarment(text) {
  // "Shirt + Trouser Co-ord" and "Pajama Top & Pant Set" are sets, whatever they are made of.
  if (/[+&].*\b(?:sets?|co-?ords?)\b/i.test(text) && !/necklace|bracelet|earring|\bring|scarf|sock|beanie|hat\b|glove/i.test(text)) return { type: 'set', words: 'set' }
  for (const part of parts(text)) {
    const found = lastType(part)
    if (!found) continue
    // "Bracelet Set" and "Sock Set" are bracelets and socks; "Skirt Set" is a set.
    if (found.type === 'set') {
      const rest = lastType(part.replace(DETAILS, ' ').replace(/[-_/]+/g, ' ').replace(/\s+/g, ' ').slice(0, found.start))
      if (rest && (isExtra(rest.type) || rest.type === 'pajamas')) return rest
    }
    return found
  }
  return null
}

const cache = new Map()
export function garmentType(product) {
  const key = `${product.vendor}|${product.name}`
  if (!cache.has(key)) {
    // A store or brand called "Rowing Blazers" or "Wicked Slippers" says nothing about the piece.
    let name = product.name || ''
    // A "brand" like "Men's Apollo Dress Shirt" is the piece itself, so that one stays.
    for (const label of [product.vendor, product.brand]) if (label && label.includes(' ') && !/^(?:wo)?men[’']s |^unisex /i.test(label)) name = name.split(label).join(' ')
    cache.set(key, garmentIn(name)?.type || '')
  }
  return cache.get(key)
}

export const isType = (type, wanted) => type === wanted || Boolean(INFO.get(type)?.broader.includes(wanted))

// These hold so many differently named pieces that the category itself is the better test.
const WHOLE_CATEGORY = new Set(['top', 'shoe', 'swimwear', 'suit', 'set'])
// Details more often than garments ("Turtleneck Sweater", "Tuxedo Trousers"), so a search matches them as words.
const JUST_WORDS = new Set(['turtleneck', 'tuxedo', 'overalls', 'home', 'charm', 'pouch', 'hair accessory'])
// The garment a search asks for: { type, words }, plus category when it means the whole of one.
export function garmentWanted(query) {
  // A bare "tie" is too common in names ("Front Tie") to be a garment there, but it is what a shopper asking for one types.
  const found = garmentIn(query) || (/(?<!black |white )\btie$/.test(query.trim()) ? { type: 'tie', words: 'tie' } : null)
  if (!found || JUST_WORDS.has(found.type)) return null
  return { ...found, category: categoryOfType(found.type), whole: WHOLE_CATEGORY.has(found.type) }
}

const SHOES = new Set(TYPES.filter(([, , category]) => category === 'Shoes').map(([type]) => type))
// The name says the word too, just not last: "Penny Loafer Mule", "Cardigan Sweater", "Quilted Puffer Vest", "Necklace & Earrings Set".
function saysToo(product, type, wanted) {
  const related = INFO.get(wanted)?.broader.includes(type) || (SHOES.has(wanted) && SHOES.has(type)) || (wanted === 'vest' && ['puffer', 'jacket'].includes(type)) || (wanted === 'leggings' && type === 'pants') ||
    (product.category === 'Jewelry' && categoryOfType(type) === 'Jewelry' && categoryOfType(wanted) === 'Jewelry' && /&|\band\b/i.test(product.name))
  if (!related || wanted === 'shoe') return false
  const pattern = PATTERNS.find(([name]) => name === wanted)[1]
  pattern.lastIndex = 0
  const says = parts(product.name).slice(0, 1).some((part) => pattern.test(part.replace(DETAILS, ' ').replace(/[-_/]+/g, ' ')))
  pattern.lastIndex = 0
  return says
}

// Names that don't say what the piece is ("501 Original") are taken at the store's word for these.
const PLAIN = new Set(['jeans', 'pants', 'dress', 'skirt', 'shorts', 'jacket'])
// 2 when the piece is that garment, 1 when it is a kind of it (a cardigan for "sweater"), 0 when it is something else.
export function garmentMatch(product, wanted) {
  const type = garmentType(product)
  // "Dress Blue" and "Peacoat Blue" are colors when the piece is a shoe.
  if (product.category === 'Shoes' && !['Shoes', 'Accessories'].includes(categoryOfType(wanted))) return 0
  // Oxfords, loafers and derbies are what people mean by dress shoes, then heels.
  if (wanted === 'dress shoe') {
    if (product.category !== 'Shoes' || /sneaker|trainer|runner|slipper/i.test(product.name)) return 0
    if (type === wanted || type === 'loafer' || /\b(?:oxfords?|derby|derbies|brogues?|wing ?tips?|dress shoes?)\b/i.test(product.name)) return 2
    return type === 'heel' ? 1 : 0
  }
  // "Trunks" are swim trunks when the store sells them as swimwear, and underwear otherwise.
  if (type === 'boxers' && product.category === 'Swimwear' && /\btrunks?\b/i.test(product.name)) return wanted === 'swim trunks' ? 2 : wanted === 'swimwear' ? 1 : 0
  if (type === wanted) return 2
  // A turtleneck dress or leotard is not a sweater.
  if (type === 'turtleneck' && wanted === 'sweater' && !['Knitwear', 'Tops'].includes(product.category)) return 0
  // Few stores write "tracksuit": matching track or sweat sets and their pieces are what it means.
  if (wanted === 'tracksuit' && /\btrack (?:pants?|jackets?|tops?|suits?)\b|\bsweat ?suits?\b/i.test(product.name)) return 1
  // Sleep sets, shorts and trousers are pajamas too, whatever the store files them under.
  if (wanted === 'pajamas' && /\b(?:pajamas?|pyjamas?|pjs?|sleep (?:shorts?|sets?|pants?|shirts?|trousers?))\b/i.test(product.name)) return 2
  if (wanted === 'slide' && product.category === 'Shoes' && /\bslides?\b/i.test(product.name)) return 1
  if (wanted === 'chinos' && isType(type, 'pants') && /\bkhakis?\b/i.test(`${product.name} ${product.color}`)) return 1
  if (isType(type, wanted) || saysToo(product, type, wanted)) return 1
  // "Denim Slim Pants" filed under Jeans.
  if (wanted === 'jeans' && isType(type, 'pants') && product.category === 'Jeans') return 1
  // Any pants but sweatpants will do for "trousers".
  if (wanted === 'trousers' && ['pants', 'chinos', 'suit trousers'].includes(type)) return 1
  // Heeled sandals and boots are heels too.
  if (wanted === 'heel' && product.category === 'Shoes' && /\b(?:heel(?:ed|s)?|stilettos?)\b/i.test(product.name)) return 1
  return !type && PLAIN.has(wanted) && product.category === categoryOfType(wanted) ? 1 : 0
}

export const categoryOfType = (type) => INFO.get(type)?.category || ''

// Pairs where the store's own choice is as good as ours, so it is kept.
const KEEP = {
  Activewear: ['Tops', 'Pants', 'Shorts', 'Knitwear', 'Intimates', 'Outerwear', 'Skirts'],
  Suits: ['Outerwear', 'Pants'],
  Outerwear: ['Knitwear', 'Tops', 'Suits'],
  Pants: ['Activewear', 'Jeans'],
  // Denim pants are jeans to a shopper.
  Jeans: ['Pants'],
  Intimates: ['Swimwear', 'Tops', 'Activewear'],
  Swimwear: ['Shorts', 'Tops', 'Intimates', 'Dresses'],
  Sets: ['Suits', 'Activewear'],
}
// What makes one of those pairs wrong after all.
const NOT_KEPT = [
  [/^Outerwear$/, /^(cardigan|hoodie|sweatshirt|sweater|t-shirt|polo|blouse|tank)$/],
  [/^Pants$/, /^(jeans)$/],
]

// Whose piece it is, when the name says it outright and the store's feed says otherwise ("Shoes - Big Kids" filed under Men).
export function correctGender(product) {
  const name = String(product.name || '')
  if (/\b(?:big|little) kids\b|^(?:the )?(?:kids|toddler|infant)[’']?s?\b/i.test(name)) return 'Children'
  if (/^women[’']s\b/i.test(name)) return 'Women'
  return product.gender
}

export function correctCategory(product) {
  const type = garmentType(product)
  const right = categoryOfType(type)
  const { category } = product
  // Shoe names are full of colors and styles that are also garments ("Peacoat Blue", "Halter Back").
  if (category === 'Shoes' && !/\b(?:jeans?|pants?|shorts|t-?shirt|tank top|sweater|charm|dangle|bag|bracelet|(?:high|mid|low)[ -]rise)\b/i.test(product.name)) return category
  if (!right || right === category) return category
  if (category === 'Swimwear' && type === 'briefs' && !/swim/i.test(product.name)) return right
  // Sweatpants filed under Jeans are not jeans, unless they are made of denim.
  if (category === 'Jeans' && type === 'joggers' && !/\b(?:denim|jeans?)\b/i.test(product.name)) return right
  // Suits stay suits when the name says so; a tie or a dress filed there does not.
  if (category === 'Suits' && !/suit(?! yourself)|tux/i.test(product.name)) return right
  if ((KEEP[category] || []).includes(right) && !NOT_KEPT.some(([from, types]) => from.test(category) && types.test(type))) return category
  return right
}
