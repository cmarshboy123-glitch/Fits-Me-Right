import { ArrowRight, ChevronDown, ExternalLink, SlidersHorizontal, X, Zap } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import RecentlyViewed from '../components/RecentlyViewed'
import ProductGrid, { ProductGridSkeleton } from '../components/ProductGrid'
import { categoryLabel, SHOP_CATEGORIES } from '../data/navigation'
import { fitGuide } from '../data/fitGuide'
import { getProducts, isSampleListing } from '../services/catalogService'
import { searchLiveWeb } from '../services/liveSearchService'
import { filterWebResults, intentLabels, productColorFamily, productMatchesIntent, searchCatalog, shoppingCategories, shoppingColors } from '../utils/searchIntent'
import { luxuryRetailers, webSearchDestinations } from '../utils/retailers'
import { outboundRel } from '../utils/affiliate'
import { roughUsd } from '../utils/currency'
import { isSportswear, SPORT_KINDS, sportKind } from '../utils/sportswear'
import { doorDashSearchUrl, fastDeliveryFor, mapsSearchUrl, urgencyPattern, withoutUrgency } from '../utils/fastDelivery'

// The tiers are exact: budget is under $60, treat is $60 to $179.99, splurge is $180 and up.
const priceOptions = [['All prices', ''], ['On a budget · under $60', 'budget'], ['Money to spend · $60–$179', 'treat'], ['Let’s splurge · $180+', 'splurge']]
const sortOptions = [['Best first', ''], ['Price: low to high', 'low'], ['Price: high to low', 'high']]

// With no search words, the grid shows clothing, shoes and everyday pieces first and small extras
// (socks, scrunchies, bracelets, underwear) last, instead of a random mix of everything.
const CATEGORY_RANK = { Dresses: 0, Tops: 0, Pants: 0, Jeans: 0, Skirts: 0, Shorts: 0, Outerwear: 0, Knitwear: 0, Suits: 0, Shoes: 0, Activewear: 1, Swimwear: 1, Accessories: 2, Jewelry: 2, Intimates: 2 }

// Stores rarely say which body types a piece suits, so almost every listing carries all of them and picking one
// would change nothing. Where a listing does say it (petite, tall, plus in the name) we narrow to those.
const BODY_SIGNALS = { Petite: /petite/i, Tall: /\btall\b/i, Plus: /\bplus\b|\bcurve\b|\b[1-4]x\b/i, 'Big & Tall': /\bbig\b|\btall\b/i }
function bodyTypeMatches(product, selected) {
  if (!selected) return true
  const signal = BODY_SIGNALS[selected]
  if (signal && product.fromFeed) return signal.test(product.name || '')
  return Boolean(product.bodyType?.includes(selected === 'Balanced' ? 'Regular' : selected))
}
// Body types without a word stores use (Curvy, Straight, Slim, Broad and so on) don't narrow anything. Instead the
// shapes our Fit Guide suggests for that body type (its "shop" searches, for example pencil skirts for Curvy) come
// first. A piece counts when its name has every word of one of those searches.
const shapeWords = (term) => term.toLowerCase().replace(/-/g, ' ').replace(/\bsize \S+/g, '').split(/\s+/).filter(Boolean).map((word) => word.replace(/s$/, ''))
function shapeGuide(gender, selected) {
  if (!selected || BODY_SIGNALS[selected]) return null
  const entry = (fitGuide[gender] || []).find((item) => item.type === selected) || [...fitGuide.Women, ...fitGuide.Men].find((item) => item.type === selected)
  if (!entry) return null
  return { labels: entry.shop.map(([label]) => label), terms: entry.shop.map(([, words]) => shapeWords(words)), gender: fitGuide.Women.includes(entry) ? 'Women' : 'Men' }
}
function suitsShape(product, guide) {
  const words = ` ${(product.name || '').toLowerCase().replace(/[-/]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).map((word) => word.replace(/s$/, '')).join(' ')} `
  return guide.terms.some((term) => term.every((word) => words.includes(` ${word} `)))
}

// The Size filter. Sizes come from the store feeds (the sizes a store listed as in stock on the feed date),
// so a piece with no size list is left out while a size is chosen. XXL and 2XL are the same size.
const SIZE_OPTIONS = [['All sizes', ''], ...['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'].map((size) => [size, size.toLowerCase()]), ...['0', '2', '4', '6', '8', '10', '12', '14', '16'].map((size) => [`Size ${size}`, size]), ['One size', 'one size']]
const sizeKey = (size) => String(size).trim().toLowerCase().replace(/^0+(?=\d)/, '').replace(/^xxxl$/, '3xl').replace(/^xxl$/, '2xl').replace(/^os$|^o\/s$|^one size fits all$/, 'one size')
function sizeMatches(product, size) {
  if (!size) return true
  // Links typed or shared by hand may say size=M or size=XXL; the menu writes size=m.
  const wanted = sizeKey(size)
  return [...(product.availableShirtSizes || []), ...(product.availablePantsSizes || [])].some((listed) => sizeKey(listed) === wanted)
}
// Words in a search that ask for a fit stores do name (a petite blazer, tall jeans, plus-size dresses).
const FIT_WORDS = [['petite', /\bpetites?\b/i], ['tall', /\btall\b/i], ['plus size', /\bplus(?:[- ]size)?\b|\bcurve\b/i]]

// One-tap starting points shown when a search finds nothing. Each is checked against the real catalog.
const popularSearches = [
  ['Tuxedos', '/shop?collection=tuxedos'],
  ['Black dress', '/shop?q=black+dress'],
  ['Leather jacket', '/shop?q=leather+jacket'],
  ['White sneakers', '/shop?q=white+sneakers'],
  ['Linen shirt', '/shop?q=linen+shirt'],
]
// With no category or search chosen, the shop is laid out in sections, one per category, this many pieces each.
const SECTION_SIZE = 4
// The Item filter: the same test the search engine uses, so a category's count and its page always agree.
const matchesCategory = (product, category) => (category === 'Activewear' ? isSportswear(product) : productMatchesIntent(product, { text: '', color: '', category, maxPrice: null, minPrice: null, size: '', gender: '' }))
const womenBodyTypes =['Straight', 'Curvy', 'Athletic', 'Petite', 'Tall', 'Plus']
const menBodyTypes = ['Slim', 'Balanced', 'Athletic', 'Broad', 'Big & Tall', 'Short']
// Catalog is thousands of items deep now — render a page at a time instead
// of the whole filtered result set, so a broad or empty filter doesn't
// dump every matching card into the DOM at once.
const PAGE_SIZE = 24
// Below this many matches in our own catalog, real listings from around the web
// are fetched automatically to fill the gaps.
const THIN_RESULTS = 40

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [retailer, setRetailer] = useState(searchParams.get('store') || '')
  const [brand, setBrand] = useState(searchParams.get('brand') || '')
  const [gender, setGender] = useState(searchParams.get('gender') || '')
  const [bodyType, setBodyType] = useState(searchParams.get('bodyType') || '')
  const [priceTier, setPriceTier] = useState(searchParams.get('priceTier') || '')
  const [market, setMarket] = useState(searchParams.get('market') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [color, setColor] = useState(searchParams.get('color') || '')
  const [fast, setFast] = useState(searchParams.get('fast') || '')
  // Sample listings (an example name and price, no exact product page) are hidden unless asked for.
  const [samples, setSamples] = useState(searchParams.get('samples') || '')
  // A hand-picked group of items, such as ?collection=tuxedos (men's tuxedos from the brands we checked).
  const [collection, setCollection] = useState(searchParams.get('collection') || '')
  // Inside the Sportswear collection: leggings, sports bras, shorts and so on.
  const [kind, setKind] = useState(searchParams.get('kind') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || '')
  const [size, setSize] = useState(sizeKey(searchParams.get('size') || ''))

  const [loaded, setLoaded] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  useEffect(() => { getProducts().then((items) => { setProducts(items); setLoaded(true) }) }, [])

  // The header search (and links like "Women" on the home page) change the URL while
  // this page is already mounted, so the form state has to follow the URL.
  useEffect(() => {
    setQuery(searchParams.get('q') || '')
    setRetailer(searchParams.get('store') || '')
    setBrand(searchParams.get('brand') || '')
    setGender(searchParams.get('gender') || '')
    setBodyType(searchParams.get('bodyType') || '')
    setPriceTier(searchParams.get('priceTier') || '')
    setMarket(searchParams.get('market') || '')
    setCategory(searchParams.get('category') || '')
    setColor(searchParams.get('color') || '')
    setFast(searchParams.get('fast') || '')
    setSamples(searchParams.get('samples') || '')
    setCollection(searchParams.get('collection') || '')
    setKind(searchParams.get('kind') || '')
    setSort(searchParams.get('sort') || '')
    setSize(sizeKey(searchParams.get('size') || ''))
  }, [searchParams])

  const realProducts = useMemo(() => products.filter((product) => !isSampleListing(product)), [products])
  const sampleProducts = useMemo(() => products.filter(isSampleListing), [products])
  const catalogProducts = samples ? products : realProducts
  // A store or brand in the URL stays selectable even when none of its items are shown.
  const stores = useMemo(() => [...new Set([...catalogProducts.map((product) => product.vendor), ...(retailer ? [retailer] : [])])].sort(), [catalogProducts, retailer])
  const brands = useMemo(() => [...new Set([...catalogProducts.map((product) => product.brand).filter(Boolean), ...(brand ? [brand] : [])])].sort(), [catalogProducts, brand])
  const bodyTypes = gender === 'Women' ? womenBodyTypes : gender === 'Men' ? menBodyTypes : [...new Set([...womenBodyTypes, ...menBodyTypes])]

  // Typing stays responsive while the catalog search catches up.
  const deferredQuery = useDeferredValue(query)
  const search = useMemo(() => (deferredQuery.trim() ? searchCatalog(catalogProducts, deferredQuery) : null), [catalogProducts, deferredQuery])
  const understood = search ? intentLabels(search.intent) : []

  // One definition of "this item passes these filters", so the results and the "remove a filter" suggestions agree.
  const makePasses = (f) => (product) => (
    (!f.retailer || product.vendor === f.retailer) && (!f.brand || product.brand === f.brand) &&
    (!f.gender || product.gender === f.gender) && bodyTypeMatches(product, f.bodyType) &&
    (!f.priceTier || product.priceTier === f.priceTier) && (!f.market || product.storeTier === f.market) &&
    (!f.category || matchesCategory(product, f.category)) &&
    (!f.color || productColorFamily(product.color) === f.color) &&
    (!f.fast || fastDeliveryFor(product.vendor)) &&
    (f.collection !== 'tuxedos' || product.tuxedo === true) &&
    (f.collection !== 'sportswear' || isSportswear(product)) &&
    (!f.kind || sportKind(product) === f.kind) &&
    sizeMatches(product, f.size)
  )
  const activeFilters = { retailer, brand, gender, bodyType, priceTier, market, category, color, fast, collection, kind, size }
  const passesFilters = useMemo(() => makePasses(activeFilters), [retailer, brand, gender, bodyType, priceTier, market, category, color, fast, collection, kind, size]) // eslint-disable-line react-hooks/exhaustive-deps
  const shape = useMemo(() => shapeGuide(gender, bodyType), [gender, bodyType])
  // A search that asks for petite, tall or plus: stores don't tag those, so pieces whose name says it come first.
  const fitWord = search ? FIT_WORDS.find(([, pattern]) => pattern.test(deferredQuery)) : null
  const filtered = useMemo(() => {
    let matching = (search ? search.results : catalogProducts).filter(passesFilters)
    // Stable "these first" reordering: the Fit Guide's shapes for the chosen body type, and named fits in a search.
    const first = (test) => { const yes = []; const no = []; matching.forEach((product) => (test(product) ? yes : no).push(product)); matching = [...yes, ...no] }
    if (fitWord) first((product) => fitWord[1].test(product.name || ''))
    if (sort === 'low') return [...matching].sort((a, b) => roughUsd(a) - roughUsd(b))
    if (sort === 'high') return [...matching].sort((a, b) => roughUsd(b) - roughUsd(a))
    if (shape) first((product) => suitsShape(product, shape))
    // Search results are already in order of relevance. Otherwise keep the store mix but put everyday clothing first.
    if (search) return matching
    const rank = (product) => CATEGORY_RANK[product.category] ?? 1
    const shapeRank = (product) => (shape && suitsShape(product, shape) ? 0 : 1)
    return matching.map((product, index) => [product, index]).sort((a, b) => shapeRank(a[0]) - shapeRank(b[0]) || rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([product]) => product)
  }, [catalogProducts, search, passesFilters, sort, shape, fitWord?.[0]]) // eslint-disable-line react-hooks/exhaustive-deps
  const shapeCount = useMemo(() => (shape ? filtered.filter((product) => suitsShape(product, shape)).length : 0), [filtered, shape])
  const fitCount = useMemo(() => (fitWord ? filtered.filter((product) => fitWord[1].test(product.name || '')).length : 0), [filtered, fitWord?.[0]]) // eslint-disable-line react-hooks/exhaustive-deps

  // How many hidden sample listings would match the same search and filters.
  const hiddenSamples = useMemo(() => {
    if (samples || !loaded) return 0
    const pool = deferredQuery.trim() ? searchCatalog(sampleProducts, deferredQuery).results : sampleProducts
    return pool.filter(passesFilters).length
  }, [samples, loaded, deferredQuery, sampleProducts, passesFilters])
  const realShown = samples ? filtered.filter((product) => !isSampleListing(product)).length : filtered.length

  const activeCount = [query, retailer, brand, gender, bodyType, priceTier, market, category, color, fast, collection, size].filter(Boolean).length
  // The filters tucked under "More filters", counted for its badge.
  const moreCount = [retailer, brand, color, bodyType, market, fast, samples].filter(Boolean).length
  const chips = [
    query.trim() && [`“${query.trim()}”`, 'q'],
    gender && [`For: ${gender}`, 'gender'],
    category && [`Item: ${category}`, 'category'],
    priceTier && [priceOptions.find(([, value]) => value === priceTier)?.[0], 'priceTier'],
    size && [`Size: ${SIZE_OPTIONS.find(([, value]) => value === size)?.[0].replace(/^Size /, '') || size}`, 'size'],
    retailer && [`Store: ${retailer}`, 'store'],
    brand && [`Brand: ${brand}`, 'brand'],
    color && [`Color: ${shoppingColors.find((option) => option.value === color)?.label || color}`, 'color'],
    bodyType && [`Body type: ${bodyType}`, 'bodyType'],
    market && [`Market: ${market}`, 'market'],
    fast && ['Same-day delivery', 'fast'],
    samples && ['Including samples', 'samples'],
    collection && [collection === 'tuxedos' ? 'Tuxedos' : collection === 'sportswear' ? 'Sportswear' : collection, 'collection'],
    kind && [`Type: ${kind}`, 'kind'],
  ].filter(Boolean)

  const visibleChips = chips.filter(([, key]) => !['gender', 'category', 'collection', 'kind'].includes(key))

  // When nothing matches, say which single filter to remove and how many items that would bring back.
  const filterKeyOf = { gender: 'gender', category: 'category', priceTier: 'priceTier', store: 'retailer', brand: 'brand', color: 'color', bodyType: 'bodyType', market: 'market', fast: 'fast', collection: 'collection', kind: 'kind', size: 'size' }
  const relaxations = loaded && filtered.length === 0
    ? chips.filter(([, key]) => filterKeyOf[key])
      .map(([label, key]) => [label, key, (search ? search.results : catalogProducts).filter(makePasses({ ...activeFilters, [filterKeyOf[key]]: '' })).length])
      .filter(([, , matches]) => matches > 0).sort((a, b) => b[2] - a[2]).slice(0, 3)
    : []
  // Only the Style Edit sends all three (collection, body type and budget), so a plain budget filter doesn't show its banner.
  const guidedSearch = Boolean(searchParams.get('gender') && searchParams.get('bodyType') && searchParams.get('priceTier'))

  // How many results are showing. Each visit (history entry) remembers its own count, so after "Load more",
  // going to another page and pressing Back brings back the same pieces (and the scroll position with them).
  // A new search or filter starts again from the first page.
  const location = useLocation()
  // location.key is "default" for the first page after a full load, so the address is part of the key too.
  const shownKey = `fits-me-right:shown:${location.key}:${location.search}`
  const [visibleCount, setVisibleCount] = useState(() => {
    try { return Number(window.sessionStorage.getItem(shownKey)) || PAGE_SIZE } catch { return PAGE_SIZE }
  })
  const [countFor, setCountFor] = useState(location.key)
  if (countFor !== location.key) {
    setCountFor(location.key)
    let saved = 0
    try { saved = Number(window.sessionStorage.getItem(shownKey)) || 0 } catch { /* storage unavailable */ }
    setVisibleCount(saved || PAGE_SIZE)
  }
  useEffect(() => {
    try { window.sessionStorage.setItem(shownKey, String(visibleCount)) } catch { /* storage unavailable */ }
  }, [shownKey, visibleCount])
  const visibleProducts = filtered.slice(0, visibleCount)

  // Browsing (no search, no category, no hand-picked collection) is laid out in sections, one per category in the
  // shop's order, each with a few pieces and a "View all" link, instead of one long mixed grid.
  const categoryOrder = SHOP_CATEGORIES[gender] || SHOP_CATEGORIES['']
  const browsing = !search && !category && !collection
  const sections = useMemo(() => {
    if (!browsing) return []
    const byCategory = new Map()
    filtered.forEach((product) => {
      const key = product.category || 'Other'
      if (!byCategory.has(key)) byCategory.set(key, [])
      byCategory.get(key).push(product)
    })
    const ordered = [...categoryOrder.filter((key) => byCategory.has(key)), ...[...byCategory.keys()].filter((key) => !categoryOrder.includes(key))]
    return ordered.map((key) => [key, byCategory.get(key)])
  }, [browsing, filtered, categoryOrder])
  // How many pieces each category would show with everything else as it is. The category row and the
  // "View all" links use it, and only offer categories that have something to show.
  const categoryCounts = useMemo(() => {
    const pool = (search ? search.results : catalogProducts).filter(makePasses({ ...activeFilters, category: '' }))
    return Object.fromEntries(categoryOrder.map((key) => [key, pool.filter((product) => matchesCategory(product, key)).length]))
  }, [categoryOrder, search, catalogProducts, retailer, brand, gender, bodyType, priceTier, market, color, fast, collection, kind, size]) // eslint-disable-line react-hooks/exhaustive-deps

  // The page title says where you are.
  const trimmedQuery = (searchParams.get('q') || '').trim()
  const possessive = { Women: 'Women’s', Men: 'Men’s', Children: 'Children’s' }[gender]
  const pageTitle = collection === 'tuxedos' ? 'Tuxedos'
    : collection === 'sportswear' ? (possessive ? `${possessive} sportswear` : 'Sportswear')
    : trimmedQuery ? `“${trimmedQuery}”`
    : category ? (possessive ? `${possessive} ${categoryLabel(category).toLowerCase()}` : categoryLabel(category))
    : [retailer || gender, { budget: 'under $60', treat: '$60 to $179', splurge: '$180 and up' }[priceTier]].filter(Boolean).join(' ') || 'Shop every store'
  // The browser tab and history say where you are too (Layout leaves the shop's tab title to this page).
  useEffect(() => {
    const where = trimmedQuery ? `Search: ${trimmedQuery}` : pageTitle === 'Shop every store' ? 'Shop every store' : pageTitle
    document.title = `${where} | Fits Me Right`
  }, [pageTitle, trimmedQuery])
  const pageIntro = collection === 'tuxedos' ? 'Men’s tuxedos and tuxedo jackets read from the brands’ own sites, with the price each one listed on Nov 10, 2026.'
    : collection === 'sportswear' ? 'Leggings, sports bras, shorts, joggers and running gear from the stores in our marketplace.'
    : trimmedQuery ? 'Search results from every store in the marketplace.'
    : 'Real pieces from every store in our marketplace. Each one opens on the store’s own site.'
  const storeCount = new Set(filtered.map((product) => product.vendor)).size

  // Real listings from around the web (Google Shopping) for what the catalog
  // can't fully answer. Fetched on its own when our results are thin or only a
  // loosened match; otherwise offered behind a button, because the search quota
  // is shared by every visitor.
  const liveQuery = withoutUrgency(search?.correctedQuery || deferredQuery)
  const webResults = useMemo(() => webSearchDestinations(liveQuery), [liveQuery])
  const [liveResults, setLiveResults] = useState([])
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveRequested, setLiveRequested] = useState(false)
  // Keep only the listings that fit what was actually typed (right color, garment, gender, price).
  const webListings = useMemo(() => (search ? filterWebResults(liveResults, search.intent).filter((result) => result.link) : []), [liveResults, search])
  const canSearchWeb = loaded && Boolean(search) && liveQuery.length >= 3
  const wantLive = canSearchWeb && (filtered.length < THIN_RESULTS || Boolean(search.relaxed) || liveRequested)

  useEffect(() => { setLiveRequested(false) }, [liveQuery])
  useEffect(() => {
    if (!wantLive) { setLiveResults([]); setLiveLoading(false); return undefined }

    let stale = false
    setLiveLoading(true)
    const timer = setTimeout(() => {
      searchLiveWeb(liveQuery)
        .then((results) => { if (!stale) setLiveResults(results) })
        .finally(() => { if (!stale) setLiveLoading(false) })
    }, 600)
    return () => { stale = true; clearTimeout(timer) }
  }, [wantLive, liveQuery])

  // Every filter change goes through here: it updates the address (so the page, the link and the chips agree),
  // keeps whatever is typed in the search box, and applies at once.
  const update = (changes) => {
    // Built from the address as it is right now, so two quick changes in a row both stick.
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous)
      if (query.trim()) params.set('q', query.trim()); else params.delete('q')
      Object.entries(changes).forEach(([key, value]) => { if (value) params.set(key, value); else params.delete(key) })
      return params
    })
  }

  const clearAll = () => {
    setQuery(''); setRetailer(''); setBrand(''); setGender(''); setBodyType(''); setPriceTier(''); setMarket(''); setCategory(''); setColor(''); setFast(''); setSamples(''); setCollection(''); setKind(''); setSort(''); setSize(''); setSearchParams({})
  }

  // Turning samples on or off keeps every other search and filter as it is.
  const toggleSamples = (value) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set('samples', value); else params.delete('samples')
    setSearchParams(params)
  }

  // For a store (or a store named in the search) that has no real listings here, a way to its own site.
  const storeSite = useMemo(() => {
    const named = retailer || webSearchDestinations(liveQuery).find((destination) => !/Google Shopping|Amazon/.test(destination.label))?.label.replace(/ \(searched.*$/, '')
    if (!named) return null
    const link = webSearchDestinations(retailer || liveQuery).find((destination) => destination.label.startsWith(named))
    return link ? { name: named, url: link.url } : null
  }, [retailer, liveQuery])

  return (
    <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 pb-14 pt-10 lg:px-8 lg:pt-14">
      {/* Title and a short line, centered, like a boutique's collection page. */}
      <h1 className="text-center font-serif text-3xl italic sm:text-4xl">{pageTitle}</h1>
      <p className="mx-auto mt-3 max-w-xl text-center text-[13px] leading-6 text-neutral-600">{pageIntro}</p>
      {/* A search for tuxedos also finds tuxedo shirts, trousers and dresses; point to the full suits too. */}
      {collection !== 'tuxedos' && /\btux/i.test(deferredQuery) && (
        <p className="mt-2 text-center"><button type="button" onClick={() => { setQuery(''); update({ q: '', collection: 'tuxedos', gender: '', category: '' }) }} className="min-h-11 text-[11px] uppercase tracking-[.16em] underline underline-offset-[6px]">See our hand-checked men&rsquo;s tuxedos</button></p>
      )}
      {collection === 'tuxedos' && <p className="mt-2 text-center"><button type="button" onClick={() => update({ collection: '' })} className="min-h-10 text-[11px] uppercase tracking-[.16em] underline underline-offset-4">Show everything instead</button></p>}
      {search?.correctedQuery && <p className="mt-2 text-center text-[13px] text-neutral-600">Showing results for <span className="text-black">“{search.correctedQuery}”</span></p>}

      {/* One row of categories (or, in Sportswear, of sport types) between two hairlines. */}
      {collection === 'tuxedos' ? <div className="mt-8 border-b border-neutral-200" /> : <nav aria-label={collection === 'sportswear' ? 'Sportswear types' : 'Categories'} className="mt-8 border-y border-neutral-200">
        <ul className="clean-scroll -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {collection === 'sportswear' ? (
            [['All', ''], ...SPORT_KINDS.map((type) => [type, type])].map(([label, value]) => (
              <li key={label} className="shrink-0"><CategoryLink active={kind === value} onClick={() => update({ kind: value })}>{label}</CategoryLink></li>
            ))
          ) : (
            [['All', ''], ...categoryOrder.filter((key) => !loaded || categoryCounts[key] > 0 || key === category).map((key) => [categoryLabel(key), key])].map(([label, value]) => (
              <li key={label} className="shrink-0"><CategoryLink active={category === value} onClick={() => update({ category: value })}>{label}</CategoryLink></li>
            ))
          )}
        </ul>
      </nav>}

      {guidedSearch && (
        <div className="mt-6 flex flex-col justify-between gap-2 border border-neutral-300 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-[13px]"><span className="mr-2 text-[10px] uppercase tracking-[.18em] text-neutral-500">Your style edit</span>{gender || 'Everyone'} · {bodyType || 'All body types'} · {priceOptions.find(([, value]) => value === priceTier)?.[0] || 'All prices'}</p>
          <Link to="/style/shirt-size" className="text-[11px] uppercase tracking-[.16em] underline underline-offset-4">Add size and occasion</Link>
        </div>
      )}

      {/* The filter bar: the few choices people use most, plus "More filters". Every change applies at once. */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-neutral-200 py-2">
        <span className="hidden text-[11px] uppercase tracking-[.16em] text-neutral-500 sm:inline">Filter by:</span>
        <InlineSelect label="For" value={gender} onChange={(value) => update({ gender: value, bodyType: '', category: '' })} options={[['Everyone', ''], ['Women', 'Women'], ['Men', 'Men'], ['Children', 'Children']]} />
        <InlineSelect label="Price" value={priceTier} onChange={(value) => update({ priceTier: value })} options={priceOptions} />
        <InlineSelect label="Size" value={size} onChange={(value) => update({ size: value })} options={SIZE_OPTIONS} />
        <InlineSelect label="Color" value={color} onChange={(value) => update({ color: value })} options={[['All colors', ''], ...shoppingColors.map(({ label, value }) => [label, value])]} />
        <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} aria-controls="shop-filters" className="flex min-h-11 items-center gap-1.5 text-[11px] uppercase tracking-[.16em] text-neutral-900">
          <SlidersHorizontal size={13} strokeWidth={1.5} /> More filters{moreCount > 0 ? ` (${moreCount})` : ''}
        </button>
        <span className="ml-auto"><InlineSelect label="Sort" value={sort} onChange={(value) => update({ sort: value })} options={sortOptions} /></span>
      </div>

      <div id="shop-filters" className={`${filtersOpen ? '' : 'hidden'} border-b border-neutral-200 py-6`}>
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          <FilterSelect label="Store" value={retailer} onChange={(value) => update({ store: value })} options={[['All stores', ''], ...stores.map((value) => [value, value])]} />
          <FilterSelect label="Fashion brand" value={brand} onChange={(value) => update({ brand: value })} options={[['All brands', ''], ...brands.map((value) => [value, value])]} />
          <div>
            <FilterSelect label="Body type" value={bodyType} onChange={(value) => update({ bodyType: value })} options={[['All body types', ''], ...bodyTypes.map((value) => [value, value])]} />
            <p className="mt-1.5 text-[11px] leading-4 text-neutral-500">{bodyType && BODY_SIGNALS[bodyType] ? `Showing only items whose name says “${bodyType.toLowerCase()}”.` : 'Stores don’t say which body types a piece suits. Petite, tall and plus show pieces named that way; other body types put the shapes our Fit Guide suggests first.'}</p>
          </div>
          <FilterSelect label="Market" value={market} onChange={(value) => update({ market: value })} options={[['All fashion', ''], ['Luxury', 'Luxury'], ['Asian Market', 'Asian Market'], ['Everyday & Designer', 'Everyday & Designer'], ['Resale & Vintage', 'Resale & Vintage']]} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-10">
          <FilterButtons label="Delivery speed" value={fast} onChange={(value) => update({ fast: value })} options={[['Any speed', ''], ['Same-day options', '1']]} />
          <FilterButtons label="Sample listings" value={samples} onChange={(value) => update({ samples: value })} options={[['Hidden', ''], ['Show them too', '1']]} />
        </div>
        <button type="button" onClick={() => setFiltersOpen(false)} className="mt-6 min-h-11 bg-neutral-950 px-6 text-[11px] uppercase tracking-[.16em] text-white">{loaded ? `Show ${filtered.length.toLocaleString()} pieces` : 'Done'}</button>
      </div>

      {/* Removable chips for choices not already shown in the title, category row or filter bar. */}
      {visibleChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filters in use">
          {visibleChips.map(([label, key]) => <button key={key} type="button" onClick={() => update({ [key]: '' })} aria-label={`Remove filter: ${label}`} className="flex min-h-9 items-center gap-1.5 border border-neutral-300 px-3 text-[11px] uppercase tracking-[.1em] transition hover:border-neutral-900">{label} <X size={12} strokeWidth={1.5} /></button>)}
          <button type="button" onClick={clearAll} className="min-h-9 px-2 text-[11px] uppercase tracking-[.14em] underline underline-offset-4">Clear all</button>
        </div>
      )}
      {/* Body types other than petite, tall and plus can't narrow store listings: the Fit Guide's suggested shapes come first instead, and the page says so. */}
      {bodyType && !BODY_SIGNALS[bodyType] && loaded && (
        <p className="mt-3 text-[12px] leading-5 text-neutral-500">
          {shape && shapeCount > 0
            ? <>Shapes our Fit Guide suggests for {bodyType.toLowerCase()} figures ({shape.labels.join(', ').toLowerCase()}) come first: {shapeCount.toLocaleString()} {shapeCount === 1 ? 'piece' : 'pieces'} here. Stores don&rsquo;t say which body types a piece suits, so nothing else is hidden.{' '}</>
            : <>Stores don&rsquo;t say which body types a piece suits, so &ldquo;{bodyType}&rdquo; doesn&rsquo;t narrow these results{shape ? ', and none of them is a shape our Fit Guide suggests for it' : ''}.{' '}</>}
          <Link to={`/fit-guide?gender=${shape?.gender || (gender === 'Men' ? 'Men' : 'Women')}`} className="underline underline-offset-4">Styling tips for {bodyType.toLowerCase()} shapes</Link>
        </p>
      )}
      {/* A search for a petite, tall or plus piece: stores don't tag fit, so say how many names say it. */}
      {fitWord && loaded && (
        <p className="mt-3 text-[12px] leading-5 text-neutral-500" role="status">
          {fitCount > 0
            ? `${fitCount.toLocaleString()} ${fitCount === 1 ? 'piece says' : 'pieces say'} “${fitWord[0]}” in the name and ${fitCount === 1 ? 'comes' : 'come'} first. Stores rarely tag fit, so the rest are close matches that may not be cut for ${fitWord[0]} figures.`
            : `No piece here says “${fitWord[0]}” in its name, so these are close matches that may not be cut for ${fitWord[0]} figures. Check the store’s own size guide.`}
        </p>
      )}
      {size && loaded && <p className="mt-3 text-[12px] leading-5 text-neutral-500">Size {SIZE_OPTIONS.find(([, value]) => value === size)?.[0].replace(/^Size /, '') || size}: pieces whose store listed it in stock when our product list was last updated. Stock changes, so the store&rsquo;s page has the final word.</p>}

      <div className="flex flex-col gap-1 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <p className="text-[11px] uppercase tracking-[.16em] text-neutral-700" role="status">{!loaded ? 'Loading…' : samples ? `${filtered.length.toLocaleString()} pieces, ${(filtered.length - realShown).toLocaleString()} of them sample listings` : `${filtered.length.toLocaleString()} ${filtered.length === 1 ? 'piece' : 'pieces'} from ${storeCount === 1 ? '1 store' : `${storeCount} stores`}`}</p>
        <p className="text-[11px] text-neutral-500">The store confirms live price, size and stock.</p>
      </div>

      {loaded && !samples && hiddenSamples > 0 && (filtered.length < PAGE_SIZE || retailer || market === 'Luxury') && (
        <div className="mb-8 border border-neutral-300 bg-white px-5 py-5" role="status">
          <p className="text-sm font-bold">{filtered.length === 0 ? 'We don’t have real listings for this yet.' : `Only ${filtered.length} real ${filtered.length === 1 ? 'listing matches' : 'listings match'}.`}</p>
          <p className="mt-1 text-sm leading-6 text-neutral-700">{hiddenSamples} sample {hiddenSamples === 1 ? 'listing also matches' : 'listings also match'}. Those show an example name and price, not a specific item in stock, and open the store&rsquo;s search.</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
            {storeSite && <a href={storeSite.url} target="_blank" rel={outboundRel(storeSite.url)} className="inline-flex min-h-10 items-center gap-1.5 underline">Shop {storeSite.name} directly <ExternalLink size={12} /></a>}
            <button type="button" onClick={() => toggleSamples("1")} className="min-h-10 underline">Show the {hiddenSamples} sample {hiddenSamples === 1 ? 'listing' : 'listings'}</button>
          </div>
          {market === 'Luxury' && (
            <div className="mt-4 border-t border-neutral-200 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500">Go to the houses themselves</p>
              <div className="mt-2 flex flex-wrap gap-2">{luxuryRetailers.map((house) => { const link = webSearchDestinations(house).find((destination) => destination.label === house); return link ? <a key={house} href={link.url} target="_blank" rel="noreferrer" className="border border-neutral-300 px-3 py-1.5 text-[11px] font-bold">{house}</a> : null })}</div>
            </div>
          )}
        </div>
      )}
      {samples && (
        <p className="mb-6 text-sm text-neutral-600">Showing sample listings too. <button type="button" onClick={() => toggleSamples('')} className="font-bold underline">Hide them</button></p>
      )}

      {(fast || urgencyPattern.test(query)) && (
        <div className="mb-8 border border-neutral-300 bg-white px-5 py-5">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-neutral-500"><Zap size={13} aria-hidden="true" /> Need it fast?</p>
          <p className="mt-2 text-sm font-bold">{fast ? 'Showing only stores that offer same-day delivery. Availability depends on your address.' : 'In a hurry? Some stores deliver the same day, and many have store pickup.'}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
            <a href={doorDashSearchUrl(withoutUrgency(liveQuery) || 'clothing')} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 underline">Search DoorDash for “{withoutUrgency(liveQuery) || 'clothing'}” <ExternalLink size={12} /></a>
            <a href={mapsSearchUrl(withoutUrgency(liveQuery))} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 underline">Find it in stores near me <ExternalLink size={12} /></a>
            <Link to="/fast" className="inline-flex min-h-10 items-center gap-1.5 underline">All fast options <ArrowRight size={12} /></Link>
            {!fast && <button type="button" onClick={() => setFast('1')} className="underline">Show only same-day stores</button>}
          </div>
        </div>
      )}

      {search?.relaxed && filtered.length > 0 && (
        <div className="mb-8 border border-neutral-300 bg-white px-5 py-4 text-sm" role="status">
          <p className="font-bold">No exact match for “{search.relaxed.dropped.join('” or “')}”.</p>
          <p className="mt-1 text-neutral-700">Showing the closest in our marketplace{understood.length > 0 ? ` (${understood.filter((label) => !label.startsWith('“')).join(', ').toLowerCase()})` : ''}. Real listings that match your exact words are below.</p>
        </div>
      )}
      {search?.partial && !search.relaxed && filtered.length > 0 && <p className="mb-6 text-sm text-neutral-600">Nothing matched every word, so these match some of them, best matches first.</p>}
      {search?.exactCount > 0 && !search.relaxed && filtered.length > 0 && <p className="mb-6 text-sm text-neutral-600" role="status">{search.exactCount === 1 ? '1 exact match' : `${search.exactCount} exact matches`} for “{(searchParams.get('q') || query).trim()}” come first, followed by the closest other pieces.</p>}

      {filtered.length && browsing ? (
        // Browsing: one section per category, a few pieces each, with a link to see the whole category.
        <div className="space-y-16">
          {sections.map(([key, items]) => (
            <section key={key} aria-labelledby={`section-${key}`}>
              <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-neutral-200 pb-3">
                <h2 id={`section-${key}`} className="font-serif text-2xl sm:text-3xl">{categoryLabel(key)}</h2>
                <button type="button" onClick={() => update({ category: key })} className="shrink-0 text-[11px] uppercase tracking-[.16em] underline underline-offset-4">View all{categoryCounts[key] ? ` ${categoryCounts[key].toLocaleString()}` : ''}</button>
              </div>
              <ProductGrid products={items.slice(0, SECTION_SIZE)} />
            </section>
          ))}
        </div>
      ) : filtered.length ? (
        <>
          <ProductGrid products={visibleProducts} />
          {visibleCount < filtered.length && (
            <div className="mt-12 flex flex-col items-center gap-3">
              <p className="text-[11px] uppercase tracking-[.16em] text-neutral-500">Showing {visibleProducts.length.toLocaleString()} of {filtered.length.toLocaleString()}</p>
              <button onClick={() => setVisibleCount((count) => count + PAGE_SIZE)} className="min-h-12 border border-neutral-900 px-10 text-[11px] uppercase tracking-[.16em] transition hover:bg-neutral-950 hover:text-white">Load more</button>
            </div>
          )}
        </>
      ) : !loaded ? (
        <ProductGridSkeleton label="Loading the marketplace…" />
      ) : (
        <div className="bg-[#F3F2EF] px-6 py-16 text-center">
          <h2 className="font-serif text-2xl">{hiddenSamples > 0 ? 'No verified items for this yet.' : 'Nothing in our marketplace matched that search.'}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">{hiddenSamples > 0 ? 'The box above links to the store itself. ' : ''}You can also clear a filter to widen the selection{canSearchWeb ? ', or look below for the wider web.' : '.'}</p>
          {relaxations.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {relaxations.map(([label, key, matches]) => <button key={key} type="button" onClick={() => update({ [key]: '' })} className="min-h-11 border border-neutral-900 bg-white px-4 text-[11px] font-medium uppercase tracking-[.1em] transition hover:bg-neutral-950 hover:text-white">Remove “{label}” to see {matches.toLocaleString()}</button>)}
            </div>
          )}
          <button onClick={clearAll} className="mt-5 min-h-10 text-[11px] uppercase tracking-[.16em] underline underline-offset-4">Clear all filters</button>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4">
            <span className="text-[10px] uppercase tracking-[.18em] text-neutral-500">Or try</span>
            {popularSearches.map(([label, to]) => <Link key={label} to={to} className="flex min-h-10 items-center text-[11px] uppercase tracking-[.14em] underline decoration-neutral-300 underline-offset-[6px] hover:decoration-neutral-900">{label}</Link>)}
          </div>
        </div>
      )}

      {canSearchWeb && (
        <div className="mt-14 border-t border-neutral-200 pt-10">
          {liveLoading && <p className="text-xs font-bold uppercase tracking-widest text-neutral-400" role="status">Searching the web for “{liveQuery}”…</p>}

          {!liveLoading && liveResults.length > 0 && webListings.length === 0 && (
            <p className="text-sm text-neutral-600">The web had nothing that matched “{liveQuery}” closely enough to show. Try the store searches below.</p>
          )}

          {!liveLoading && webListings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-neutral-500">Live results from around the web</p>
              <p className="mt-2 max-w-2xl text-xs leading-5 text-neutral-500">{webListings.length} real listing{webListings.length === 1 ? '' : 's'} for “{liveQuery}” right now via Google Shopping, filtered to match your words. Each opens a comparison page listing every seller — prices and stock are live at the source, not from us.</p>
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
                {webListings.map((result, index) => (
                  <a key={`${result.title}-${index}`} href={result.link} target="_blank" rel="noreferrer" className="group min-w-0">
                    <div className="aspect-[4/5] overflow-hidden bg-[#F3F2EF]">
                      {result.thumbnail && <img src={result.thumbnail} alt="" className="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-105" loading="lazy" referrerPolicy="no-referrer" />}
                    </div>
                    <p className="mt-3 truncate text-[10px] font-bold uppercase tracking-[.14em] text-neutral-500">{result.source || 'Multiple sellers'}</p>
                    <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">{result.title}</h3>
                    {result.priceLabel && <p className="mt-2 text-sm font-bold">{result.priceLabel}</p>}
                    {search.intent.color && !result.colorConfirmed && <p className="mt-1 text-[10px] text-neutral-400">Color not listed by seller</p>}
                  </a>
                ))}
              </div>
            </div>
          )}

          {!liveLoading && !wantLive && (
            <div className="text-center">
              <p className="text-sm text-neutral-600">Don’t see exactly what you’re after?</p>
              <button onClick={() => setLiveRequested(true)} className="mt-4 min-h-12 border border-black px-7 text-xs font-semibold transition hover:bg-black hover:text-white">SEARCH THE WIDER WEB FOR “{liveQuery.toUpperCase()}”</button>
            </div>
          )}

          {webResults.length > 0 && (
            <div className="mx-auto mt-10 max-w-xl border-t border-neutral-300 pt-8 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-neutral-500">Or search the stores directly</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                {webResults.map(({ label, url }) => (
                  <a key={label} href={url} target="_blank" rel={outboundRel(url)} className="flex items-center gap-2 bg-black px-5 py-3 text-xs font-bold text-white transition hover:bg-neutral-700">
                    SEARCH “{liveQuery}” ON {label.toUpperCase()} <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {loaded && <RecentlyViewed />}
    </section>
  )
}

function FilterSelect({ label, value, onChange, options }) {
  return <label className="block"><span className="mb-2 block text-[10px] uppercase tracking-[.18em] text-neutral-500">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="min-h-11 w-full rounded-none border-b border-neutral-300 bg-transparent text-[13px] outline-none transition focus:border-neutral-900">{options.map(([name, optionValue]) => <option key={`${label}-${name}`} value={optionValue}>{name}</option>)}</select></label>
}

// A quiet dropdown for the filter bar: the label and the current choice in small capitals, no box.
function InlineSelect({ label, value, onChange, options }) {
  const current = options.find(([, optionValue]) => optionValue === value)?.[0]
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center gap-1.5 text-[11px] uppercase tracking-[.16em] text-neutral-900">
      <span className={value ? 'text-neutral-500' : ''}>{label}{value ? ':' : ''}</span>
      {value && <span className="max-w-[9rem] truncate">{current}</span>}
      <ChevronDown size={13} strokeWidth={1.5} aria-hidden="true" />
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} className="absolute inset-0 cursor-pointer opacity-0">{options.map(([name, optionValue]) => <option key={`${label}-${name}`} value={optionValue}>{name}</option>)}</select>
    </label>
  )
}

// On a phone the category row scrolls sideways; the current category is brought into view so you can see where
// you are (only the row moves, never the page).
function CategoryLink({ active, onClick, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const button = ref.current
    const row = button?.closest('ul')
    if (!active || !row || row.scrollWidth <= row.clientWidth) return
    const offset = button.getBoundingClientRect().left - row.getBoundingClientRect().left
    row.scrollLeft = Math.max(0, row.scrollLeft + offset - (row.clientWidth - button.offsetWidth) / 2)
  }, [active])
  return <button ref={ref} type="button" onClick={onClick} aria-pressed={active} className={`flex min-h-12 items-center whitespace-nowrap border-b px-3 text-[11px] uppercase tracking-[.16em] transition ${active ? 'border-neutral-950 text-black' : 'border-transparent text-neutral-600 hover:text-black'}`}>{children}</button>
}

function FilterButtons({ label, value, onChange, options }) {
  return <div className="mt-5"><p className="mb-2 text-[10px] uppercase tracking-[.18em] text-neutral-500">{label}</p><div className="flex flex-wrap gap-2">{options.map(([name, optionValue]) => <button type="button" key={name} onClick={() => onChange(optionValue)} aria-pressed={value === optionValue} className={`min-h-10 px-4 text-[11px] uppercase tracking-[.12em] transition ${value === optionValue ? 'bg-neutral-950 text-white' : 'border border-neutral-300 text-neutral-700 hover:border-neutral-900'}`}>{name}</button>)}</div></div>
}
