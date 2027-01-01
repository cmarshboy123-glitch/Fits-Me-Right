export const retailerNames = [
  'Nordstrom', "Macy's", 'Zara', 'H&M', 'ASOS', "Bloomingdale's", 'Bershka',
  'Saks Fifth Avenue', 'Neiman Marcus', 'Bergdorf Goodman', 'Anthropologie', 'Urban Outfitters',
  'Gap', 'Old Navy', 'Banana Republic', 'J.Crew', 'Madewell',
  'Abercrombie & Fitch', 'American Eagle', 'Mango', 'Forever 21', 'Express',
  'Target', 'Walmart', 'Amazon Fashion', 'Revolve', 'Nordstrom Rack',
  'UNIQLO', 'GU', 'MUJI', 'YesStyle', 'MUSINSA', 'W Concept', 'Cider',
  'Pomelo', 'Love, Bonito', 'Charles & Keith',
  'Nike', 'Adidas', 'Lululemon', 'Puma', 'Under Armour', 'Supreme', 'Stüssy',
  'Reformation', 'Reiss', 'Ugg', 'Birkenstock', 'Steve Madden', 'Vans', 'Converse', 'Dr. Martens', 'Frye', 'Sorel', 'Reebok', 'K-Swiss', 'DC Shoes',
  'Kith', 'Outdoor Voices', 'Taylor Stitch', 'Faherty', 'Everlane', 'AYR',
  'Marine Layer', 'Pangaia', 'Girlfriend Collective', 'Culture Kings', 'Mack Weldon',
  'Aimé Leon Dore', 'Show Me Your Mumu', 'Edikted', 'White Fox', 'Meshki', 'Los Angeles Apparel',
  'Bode', 'Tentree', 'Bonobos', 'Johnnie-O', 'Southern Tide', 'Tommy John', 'Ministry of Supply', 'Rails',
  'BloomChic', 'Ashley Stewart', 'Kiyonna', 'Universal Standard', 'SWAK Designs', 'See Rose Go', 'Superfit Hero', 'Westport Big & Tall', 'American Tall', 'True Classic', 'Fresh Clean Threads',
  'Saturday NYC', 'Ten Thousand', 'The Sak', 'ME+EM', 'Victoria Beckham', 'Emmy Kasbit', 'Knanfe', 'Wolf & Badger',
  'Gucci', 'Louis Vuitton', 'Prada', 'Saint Laurent', 'Bottega Veneta',
  'Burberry', 'Balenciaga', 'Dior', 'Fendi', 'Versace', 'Valentino',
  'Givenchy', 'Loewe', 'Celine', 'Chanel', 'Hermès', 'Alexander McQueen',
  'Moncler', 'Ferragamo', 'Dolce & Gabbana',
]

export const luxuryRetailers = [
  'Gucci', 'Louis Vuitton', 'Prada', 'Saint Laurent', 'Bottega Veneta',
  'Burberry', 'Balenciaga', 'Dior', 'Fendi', 'Versace', 'Valentino',
  'Givenchy', 'Loewe', 'Celine', 'Chanel', 'Hermès', 'Alexander McQueen',
  'Moncler', 'Ferragamo', 'Dolce & Gabbana',
]

// Shared per-retailer search URL templates, parameterized on a query/slug pair
// so both a specific product (retailerSearchUrl) and raw free text
// (webSearchDestinations) can build a real, working destination for the
// same set of stores.
function buildDestinations(query, slug) {
  return {
    Nordstrom: `https://www.nordstrom.com/sr?keyword=${query}`,
    "Macy's": `https://www.macys.com/shop/featured/${slug}`,
    Zara: `https://www.zara.com/us/en/search?searchTerm=${query}`,
    'H&M': `https://www2.hm.com/en_us/search-results.html?q=${query}`,
    ASOS: `https://www.asos.com/us/search/?q=${query}`,
    "Bloomingdale's": `https://www.bloomingdales.com/shop/featured/${slug}`,
    'Saks Fifth Avenue': `https://www.saksfifthavenue.com/search?q=${query}`,
    'Neiman Marcus': `https://www.neimanmarcus.com/search.jsp?N=0&Ntt=${query}`,
    // Bergdorf's own search page can't be read by our tools (it blocks automated visits), so this searches
    // only bergdorfgoodman.com through Google.
    'Bergdorf Goodman': `https://www.google.com/search?q=site%3Abergdorfgoodman.com+${query}`,
    Anthropologie: `https://www.anthropologie.com/search?q=${query}`,
    'Urban Outfitters': `https://www.urbanoutfitters.com/search?q=${query}`,
    Gap: `https://www.gap.com/browse/search.do?searchText=${query}`,
    'Old Navy': `https://oldnavy.gap.com/browse/search.do?searchText=${query}`,
    'Banana Republic': `https://bananarepublic.gap.com/browse/search.do?searchText=${query}`,
    'J.Crew': `https://www.jcrew.com/r/search?Ntrm=${query}`,
    Madewell: `https://www.madewell.com/search?q=${query}`,
    'Abercrombie & Fitch': `https://www.abercrombie.com/shop/us/search?searchTerm=${query}`,
    'American Eagle': `https://www.ae.com/us/en/x/search?text=${query}`,
    Mango: `https://shop.mango.com/us/en/search?q=${query}`,
    Bershka: `https://www.bershka.com/us/search?searchTerm=${query}`,
    'Forever 21': `https://www.forever21.com/us/search?q=${query}`,
    Express: `https://www.express.com/search?q=${query}`,
    Target: `https://www.target.com/s?searchTerm=${query}`,
    Walmart: `https://www.walmart.com/search?q=${query}`,
    'Amazon Fashion': `https://www.amazon.com/s?k=${query}`,
    Revolve: `https://www.revolve.com/r/Search.jsp?search=${query}`,
    'Nordstrom Rack': `https://www.nordstromrack.com/search?keyword=${query}`,
    UNIQLO: `https://www.uniqlo.com/us/en/search?q=${query}`,
    GU: `https://www.gu-global.com/us/en/search?q=${query}`,
    MUJI: `https://www.muji.us/search?q=${query}`,
    YesStyle: `https://www.yesstyle.com/en/list.html?q=${query}`,
    MUSINSA: `https://global.musinsa.com/us/search?keyword=${query}`,
    'W Concept': `https://us.wconcept.com/catalogsearch/result/?q=${query}`,
    Cider: `https://www.shopcider.com/search/results?q=${query}`,
    Pomelo: `https://www.pomelofashion.com/th/en/search?query=${query}`,
    'Love, Bonito': `https://www.lovebonito.com/us/search?q=${query}`,
    'Charles & Keith': `https://www.charleskeith.com/us/search?q=${query}`,
    Nike: `https://www.nike.com/w?q=${query}`,
    Adidas: `https://www.adidas.com/us/search?q=${query}`,
    Lululemon: `https://shop.lululemon.com/search?Ntt=${query}`,
    Puma: `https://us.puma.com/us/en/search?q=${query}`,
    'Under Armour': `https://www.underarmour.com/en-us/search?q=${query}`,
    Supreme: `https://www.supremenewyork.com/search?q=${query}`,
    Stüssy: `https://www.stussy.com/search?q=${query}`,
    Reformation: `https://www.thereformation.com/search?q=${query}`,
    Reiss: `https://www.reiss.com/us/search?q=${query}`,
    Ugg: `https://www.ugg.com/search?q=${query}`,
    Birkenstock: `https://www.birkenstock.com/us/search/?q=${query}`,
    'Steve Madden': `https://www.stevemadden.com/search?q=${query}`,
    Vans: `https://www.vans.com/en-us/search?q=${query}`,
    Converse: `https://www.converse.com/search?q=${query}`,
    'Dr. Martens': `https://www.drmartens.com/us/en/search?q=${query}`,
    Reebok: `https://www.reebok.com/search?q=${query}`,
    'K-Swiss': `https://kswiss.com/search?q=${query}`,
    'DC Shoes': `https://www.dcshoes.com/search?q=${query}`,
    Frye: `https://www.thefryecompany.com/search?q=${query}`,
    // Sorel's site turns automated visits away, so its search address couldn't be checked: this opens its home page.
    Sorel: 'https://www.sorel.com/',
    Kith: `https://kith.com/search?q=${query}`,
    'Outdoor Voices': `https://www.outdoorvoices.com/search?q=${query}`,
    'Taylor Stitch': `https://www.taylorstitch.com/search?q=${query}`,
    Faherty: `https://fahertybrand.com/search?q=${query}`,
    Everlane: `https://www.everlane.com/search?q=${query}`,
    AYR: `https://www.ayr.com/search?q=${query}`,
    'Marine Layer': `https://www.marinelayer.com/search?q=${query}`,
    Pangaia: `https://pangaia.com/search?q=${query}`,
    'Girlfriend Collective': `https://girlfriend.com/search?q=${query}`,
    'Culture Kings': `https://www.culturekings.com/search?q=${query}`,
    'Mack Weldon': `https://mackweldon.com/search?q=${query}`,
    'Aimé Leon Dore': `https://www.aimeleondore.com/search?q=${query}`,
    'Show Me Your Mumu': `https://www.showmeyourmumu.com/search?q=${query}`,
    Edikted: `https://www.edikted.com/search?q=${query}`,
    'White Fox': `https://www.whitefoxboutique.com/search?q=${query}`,
    Meshki: `https://meshki.us/search?q=${query}`,
    'Los Angeles Apparel': `https://losangelesapparel.net/search?q=${query}`,
    BloomChic: `https://bloomchic.com/search?q=${query}`,
    'Ashley Stewart': `https://www.ashleystewart.com/search?q=${query}`,
    Kiyonna: `https://www.kiyonna.com/search?q=${query}`,
    'Universal Standard': `https://www.universalstandard.com/search?q=${query}`,
    'SWAK Designs': `https://www.swakdesigns.com/search?q=${query}`,
    'See Rose Go': `https://seerosego.com/search?q=${query}`,
    'Superfit Hero': `https://superfithero.com/search?q=${query}`,
    'Westport Big & Tall': `https://www.westportbigandtall.com/search?q=${query}`,
    'American Tall': `https://americantall.com/search?q=${query}`,
    'True Classic': `https://trueclassictees.com/search?q=${query}`,
    'Fresh Clean Threads': `https://www.freshcleantees.com/search?q=${query}`,
    Bode: `https://bode.com/search?q=${query}`,
    Tentree: `https://www.tentree.com/search?q=${query}`,
    Bonobos: `https://bonobos.com/search?q=${query}`,
    'Johnnie-O': `https://johnnie-o.com/search?q=${query}`,
    'Southern Tide': `https://southerntide.com/search?q=${query}`,
    'Tommy John': `https://tommyjohn.com/search?q=${query}`,
    'Ministry of Supply': `https://ministryofsupply.com/search?q=${query}`,
    Rails: `https://www.rails.com/search?q=${query}`,
    'Saturday NYC': `https://www.saturdaysnyc.com/search?q=${query}`,
    'Ten Thousand': `https://www.tenthousand.cc/search?q=${query}`,
    'The Sak': `https://www.thesak.com/search?q=${query}`,
    'ME+EM': `https://www.meandem.com/us/search?query=${query}`,
    'Victoria Beckham': `https://www.victoriabeckham.com/search?q=${query}`,
    'Emmy Kasbit': `https://emmykasbit.com/?s=${query}&post_type=product`,
    Knanfe: `https://knanfe.com/search?q=${query}`,
    'Wolf & Badger': `https://www.wolfandbadger.com/us/search/?q=${query}`,
    Gucci: 'https://www.gucci.com/us/en/',
    'Louis Vuitton': 'https://us.louisvuitton.com/eng-us/homepage',
    Prada: 'https://www.prada.com/us/en.html',
    'Saint Laurent': 'https://www.ysl.com/en-us',
    'Bottega Veneta': 'https://www.bottegaveneta.com/en-us',
    Burberry: 'https://us.burberry.com/',
    Balenciaga: 'https://www.balenciaga.com/en-us',
    Dior: 'https://www.dior.com/en_us/fashion',
    Fendi: 'https://www.fendi.com/us-en/',
    Versace: 'https://www.versace.com/us/en/',
    Valentino: 'https://www.valentino.com/en-us/',
    Givenchy: 'https://www.givenchy.com/us/en-US/homepage',
    Loewe: 'https://www.loewe.com/usa/en/home',
    Celine: 'https://www.celine.com/en-us/homepage/',
    Chanel: 'https://www.chanel.com/us/fashion/',
    Hermès: 'https://www.hermes.com/us/en/',
    'Alexander McQueen': 'https://www.alexandermcqueen.com/en-us',
    Moncler: 'https://www.moncler.com/en-us/',
    Ferragamo: 'https://www.ferragamo.com/shop/us/en',
    'Dolce & Gabbana': 'https://www.dolcegabbana.com/en-us/',
  }
}

export function retailerSearchUrl(product) {
  // Colorway suffixes ("Old Skool Sneaker – Black") narrow a retailer search to
  // nothing when the store lists colors as filters, so search the model name.
  const text = `${product.brand || ''} ${product.name.replace(/\s–\s[^–]+$/, '')}`.trim()
  const query = encodeURIComponent(text)
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return buildDestinations(query, slug)[product.vendor] || '#'
}

// The catalog can never stock literally everything — no static dataset can.
// When a search doesn't match anything we carry, this gives the raw query
// somewhere real to go: a direct search at the specific store it names (if
// any), plus Google Shopping and Amazon as universal fallbacks — so typing
// anything still surfaces real, live results instead of a dead end.
export function webSearchDestinations(rawQuery) {
  const text = rawQuery.trim()
  if (!text) return []
  const query = encodeURIComponent(text)
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const destinations = buildDestinations(query, slug)

  const lowerText = text.toLowerCase()
  // Whole names only, so "gucci bag" isn't taken for GU or "Mayra dress" for AYR.
  const nameStart = (name) => ` ${lowerText} `.search(new RegExp(`[^a-z0-9]${name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9])`))
  const matchedRetailer = retailerNames.find((name) => nameStart(name) >= 0)

  const results = []
  if (matchedRetailer && destinations[matchedRetailer] && destinations[matchedRetailer] !== '#') {
    // Searching a store for its own name adds nothing ("Bergdorf Goodman silk dress" -> "silk dress").
    const nameAt = nameStart(matchedRetailer)
    const itemText = `${text.slice(0, nameAt)} ${text.slice(nameAt + matchedRetailer.length)}`.replace(/\s+/g, ' ').trim() || text
    const storeUrl = buildDestinations(encodeURIComponent(itemText), itemText.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))[matchedRetailer]
    const viaGoogle = storeUrl.startsWith('https://www.google.com/')
    results.push({ label: viaGoogle ? `${matchedRetailer} (searched through Google)` : matchedRetailer, url: storeUrl })
  }
  results.push({ label: 'Google Shopping', url: `https://www.google.com/search?tbm=shop&q=${query}` })
  results.push({ label: 'Amazon', url: `https://www.amazon.com/s?k=${query}` })
  return results
}
