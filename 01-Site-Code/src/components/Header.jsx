import { ORDERS_OPEN } from '../data/services'
import { Building2, ChevronDown, ChevronRight, CircleHelp, FileText, Heart, Mail, Menu, Receipt, Search, Shield, ShoppingBag, Smartphone, UserRound, X } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'
import { useBag } from '../context/BagContext'
import { useAuth } from '../context/AuthContext'
import { getRealProducts } from '../services/catalogService'
import { searchCatalog } from '../utils/searchIntent'
import { retailerSearchUrl, webSearchDestinations } from '../utils/retailers'
import { outboundRel } from '../utils/affiliate'
import { formatPrice } from '../utils/currency'
import { menus } from '../data/navigation'
import BrandMark from './BrandMark'
import { photoProps } from '../utils/photos'

// Boutique header: a thin announcement line, then three menus on the left (each opening a panel of small-caps
// columns and one photo), the logo in the middle, and search, wishlist and account on the right.
export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState('')
  const [mobileSection, setMobileSection] = useState('')
  const [mobileSearch, setMobileSearch] = useState(false)
  const closeTimer = useRef(null)
  const location = useLocation()
  const { count: wishlistCount } = useWishlist()
  const { count: bagCount } = useBag()
  const { user } = useAuth()

  // Any navigation closes every menu.
  useEffect(() => { setOpenMenu(''); setDrawerOpen(false); setMobileSearch(false) }, [location.pathname, location.search])
  useEffect(() => () => clearTimeout(closeTimer.current), [])
  // Fetch the three menu photos once the page has settled, so a menu never opens on a blank panel.
  useEffect(() => {
    const timer = setTimeout(() => menus.forEach((menu) => { new Image().src = menu.feature.image }), 2000)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') { setOpenMenu(''); setDrawerOpen(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const show = (label) => { clearTimeout(closeTimer.current); setOpenMenu(label) }
  const hideSoon = () => { clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setOpenMenu(''), 120) }
  const active = menus.find((menu) => menu.label === openMenu)

  return (
    <header className="sticky top-0 z-50 bg-white" onMouseLeave={hideSoon}>
      <p className="bg-neutral-950 px-4 py-2 text-center text-[11px] tracking-[.04em] text-white"><span className="sm:hidden">Every piece opens on the store&rsquo;s own site.</span><span className="hidden sm:inline">{ORDERS_OPEN ? 'Buy on each store’s own site, or ask us to buy it for you.' : 'We sell nothing ourselves: every piece opens on the store’s own site, with the price as of the date shown.'}</span></p>
      <div className="relative border-b border-neutral-200">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-2 sm:px-4 lg:h-[72px] lg:gap-x-6 lg:px-8">
          {/* Left: menus on a computer, menu and search buttons on a phone. */}
          <div className="flex items-center">
            <button type="button" onClick={() => setDrawerOpen((open) => !open)} aria-label={drawerOpen ? 'Close menu' : 'Open menu'} aria-expanded={drawerOpen} aria-controls="mobile-menu" className="grid h-11 w-11 place-items-center lg:hidden">{drawerOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}</button>
            <button type="button" onClick={() => setMobileSearch((open) => !open)} aria-label="Search" aria-expanded={mobileSearch} className="grid h-11 w-11 place-items-center lg:hidden"><Search size={20} strokeWidth={1.5} /></button>
            <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
              {menus.map((menu) => (
                <div key={menu.label} onMouseEnter={() => show(menu.label)}>
                  <button
                    type="button"
                    // A mouse has already opened the menu by hovering, so a click keeps it open; the keyboard
                    // (Enter/Space, where event.detail is 0) toggles it.
                    onClick={(event) => (event.detail === 0 ? setOpenMenu((current) => (current === menu.label ? '' : menu.label)) : show(menu.label))}
                    onFocus={() => show(menu.label)}
                    aria-expanded={openMenu === menu.label}
                    aria-controls="header-menu-panel"
                    className={`flex h-[72px] items-center border-b text-[11px] font-medium uppercase tracking-[.16em] transition ${openMenu === menu.label ? 'border-neutral-950 text-black' : 'border-transparent text-neutral-700 hover:text-black'}`}
                  >
                    {menu.label}
                  </button>
                </div>
              ))}
            </nav>
          </div>

          <Link to="/" aria-label="Fits Me Right home" className="justify-self-center"><BrandMark /></Link>

          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <HeaderSearch className="mr-3 hidden w-44 lg:block xl:w-60" />
            <Link to="/wishlist" aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} saved` : ''}`} className="grid h-11 w-11 place-items-center text-neutral-800">
              <span className="relative block">
                <Heart size={20} strokeWidth={1.5} />
                {wishlistCount > 0 && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center bg-neutral-950 px-1 text-[9px] font-semibold text-white">{wishlistCount > 9 ? '9+' : wishlistCount}</span>}
              </span>
            </Link>
            <Link to="/bag" aria-label={`Shopping bag${bagCount ? `, ${bagCount} ${bagCount === 1 ? 'piece' : 'pieces'}` : ''}`} className="grid h-11 w-11 place-items-center text-neutral-800">
              <span className="relative block">
                <ShoppingBag size={20} strokeWidth={1.5} />
                {bagCount > 0 && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center bg-neutral-950 px-1 text-[9px] font-semibold text-white">{bagCount > 9 ? '9+' : bagCount}</span>}
              </span>
            </Link>
            <Link to={user ? '/account' : '/sign-in'} aria-label={user ? 'Your account' : 'Sign in or create an account'} title={user ? 'Your account' : 'Sign in'} className="hidden h-11 w-11 place-items-center text-neutral-800 sm:grid">
              <span className="relative block">
                <UserRound size={20} strokeWidth={1.5} />
                {user && <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-neutral-950 ring-2 ring-white" aria-hidden="true" />}
              </span>
            </Link>
          </div>
        </div>

        {/* The open menu: small-caps columns of plain links and one photo, full width under the header. */}
        {active && (
          <div id="header-menu-panel" onMouseEnter={() => show(active.label)} className="absolute inset-x-0 top-full hidden border-b border-neutral-200 bg-white lg:block">
            <div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.15fr)] gap-10 px-8 pb-10 pt-8">
              {active.columns.map(([title, links]) => (
                <div key={title}>
                  <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-neutral-950">{title}</p>
                  <ul className="mt-4 space-y-1">
                    {links.map(([label, to]) => <li key={label}><Link to={to} className="block py-1 text-[13px] text-neutral-600 transition hover:text-black hover:underline hover:underline-offset-4">{label}</Link></li>)}
                  </ul>
                </div>
              ))}
              <Link to={active.feature.to} className="group relative block aspect-[4/3] overflow-hidden bg-neutral-100">
                <img src={active.feature.image} alt="" style={{ objectPosition: active.feature.position }} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" loading="lazy" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <span className="absolute inset-x-0 bottom-5 text-center text-white">
                  <span className="block font-serif text-2xl italic">{active.feature.title}</span>
                  <span className="mt-1 inline-block text-[10px] uppercase tracking-[.18em] underline underline-offset-4">{active.feature.link}</span>
                </span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {mobileSearch && (
        <div className="border-b border-neutral-200 bg-white px-4 py-3 lg:hidden">
          <HeaderSearch autoFocus />
        </div>
      )}

      {drawerOpen && (
        <div id="mobile-menu" className="max-h-[calc(100vh-100px)] overflow-y-auto border-b border-neutral-200 bg-white px-4 pb-8 lg:hidden">
          {menus.map((menu) => (
            <div key={menu.label} className="border-b border-neutral-200">
              <button type="button" onClick={() => setMobileSection((current) => (current === menu.label ? '' : menu.label))} aria-expanded={mobileSection === menu.label} className="flex min-h-14 w-full items-center justify-between text-[12px] font-medium uppercase tracking-[.16em]">
                {menu.label} <ChevronDown size={16} strokeWidth={1.5} className={`transition ${mobileSection === menu.label ? 'rotate-180' : ''}`} />
              </button>
              {mobileSection === menu.label && (
                <div className="grid gap-6 pb-6 sm:grid-cols-3">
                  {menu.columns.map(([title, links]) => (
                    <div key={title}>
                      <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{title}</p>
                      <ul className="mt-2">
                        {links.map(([label, to]) => <li key={label}><Link to={to} className="block py-2.5 text-[14px] text-neutral-800">{label}</Link></li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          <MobileList title="You" rows={[
            [UserRound, user ? 'Account' : 'Sign in or create an account', user ? '/account' : '/sign-in'],
            [Heart, `My items${wishlistCount + bagCount > 0 ? ` (${wishlistCount + bagCount})` : ''}`, '/my-items'],
            [Receipt, 'Purchase history', '/look-book?tab=purchases'],
          ]} />
          <MobileList title="Fits Me Right" rows={[
            [Building2, 'Our company', '/about'],
            [Smartphone, 'Get the FMR app', '/app'],
            [Mail, 'Contact us', '/contact'],
            [CircleHelp, 'Help', '/help'],
            [FileText, 'Terms of use', '/terms'],
            [Shield, 'Privacy notice', '/privacy'],
          ]} />
        </div>
      )}
    </header>
  )
}

// App-style list in the phone menu: an icon, a label and a chevron per row, under a small heading.
function MobileList({ title, rows }) {
  return (
    <div className="mt-6">
      <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{title}</p>
      <ul className="mt-1 border-t border-neutral-200">
        {rows.map(([Icon, label, to]) => (
          <li key={to} className="border-b border-neutral-200">
            <Link to={to} className="flex min-h-12 items-center gap-3 text-[14px] text-neutral-900">
              <Icon size={18} strokeWidth={1.4} aria-hidden="true" className="shrink-0 text-neutral-700" />
              <span className="flex-1">{label}</span>
              <ChevronRight size={16} strokeWidth={1.4} aria-hidden="true" className="text-neutral-400" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

// The search box: one engine for the whole site (searchCatalog). Suggestions appear as you type; Enter opens
// the shop with that search. The catalogue is large, so it is only fetched once someone uses the box.
function HeaderSearch({ className = '', autoFocus = false }) {
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState([])
  const [catalogReady, setCatalogReady] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const blurTimeout = useRef(null)
  const catalogRequested = useRef(false)
  const navigate = useNavigate()
  const location = useLocation()

  // On a shop search the box shows what was searched, so it can be changed in place; elsewhere it starts empty.
  useEffect(() => {
    setQuery(location.pathname === '/shop' ? new URLSearchParams(location.search).get('q') || '' : '')
  }, [location.pathname, location.search])

  const requestCatalog = () => {
    if (catalogRequested.current) return
    catalogRequested.current = true
    getRealProducts().then((items) => { setProducts(items); setCatalogReady(true) }).catch(() => setCatalogReady(true))
  }
  useEffect(() => () => clearTimeout(blurTimeout.current), [])

  const trimmedQuery = query.trim()
  const deferredQuery = useDeferredValue(trimmedQuery)
  const suggestions = useMemo(() => {
    if (!deferredQuery || !products.length) return []
    const { results, relaxed } = searchCatalog(products, deferredQuery)
    return relaxed ? [] : results.slice(0, 6)
  }, [deferredQuery, products])
  const webResults = useMemo(() => (suggestions.length === 0 ? webSearchDestinations(trimmedQuery) : []), [trimmedQuery, suggestions.length])

  const runSearch = (value) => {
    if (!value.trim()) return
    setShowSuggestions(false)
    navigate(`/shop?q=${encodeURIComponent(value.trim())}`)
  }

  const openSuggestion = (product) => {
    setShowSuggestions(false)
    const url = product.productUrl || retailerSearchUrl(product)
    if (url && url !== '#') window.open(url, '_blank', 'noreferrer')
    else runSearch(product.name)
  }

  return (
    <div className={`relative ${className}`}>
      <form role="search" onSubmit={(event) => { event.preventDefault(); runSearch(query) }} className="flex items-center border-b border-neutral-400 transition focus-within:border-black">
        <input
          value={query}
          onChange={(event) => { setQuery(event.target.value); setShowSuggestions(true) }}
          onFocus={() => { requestCatalog(); setShowSuggestions(true) }}
          onBlur={() => { blurTimeout.current = setTimeout(() => setShowSuggestions(false), 150) }}
          onKeyDown={(event) => { if (event.key === 'Escape') event.currentTarget.blur() }}
          autoFocus={autoFocus}
          className="w-full bg-transparent py-2 text-[12px] uppercase tracking-[.12em] outline-none placeholder:text-neutral-500"
          placeholder="Search"
          aria-label="Search every store"
          autoComplete="off"
          enterKeyHint="search"
          role="combobox"
          aria-expanded={showSuggestions && trimmedQuery.length > 1}
          aria-controls="header-search-suggestions"
        />
        <button aria-label="Submit search" className="grid h-9 w-8 place-items-center"><Search size={16} strokeWidth={1.5} /></button>
      </form>
      {showSuggestions && trimmedQuery.length > 1 && (
        <div id="header-search-suggestions" className="absolute right-0 top-[calc(100%+8px)] z-50 w-full min-w-[320px] border border-neutral-200 bg-white">
          {!catalogReady || (deferredQuery !== trimmedQuery && suggestions.length === 0) ? (
            <p className="px-4 py-3 text-xs text-neutral-500" role="status">Searching every store…</p>
          ) : suggestions.length > 0 ? (
            <ul>
              {suggestions.map((product) => (
                <li key={product.id}>
                  <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => openSuggestion(product)} className="flex w-full items-center gap-3 border-b border-neutral-100 px-4 py-2.5 text-left transition hover:bg-neutral-50">
                    <img {...photoProps(product.imageUrl, '48px')} alt="" referrerPolicy="no-referrer" className="h-12 w-9 shrink-0 bg-[#F3F2EF] object-contain mix-blend-multiply" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px]">{product.name}</span>
                      <span className="block truncate text-[10px] uppercase tracking-[.12em] text-neutral-500">{product.vendor}</span>
                    </span>
                    <span className="shrink-0 text-[12px]">{formatPrice(product, { whole: true })}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-3">
              <p className="text-xs text-neutral-500">Not in our marketplace yet. Search the web directly:</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {webResults.map(({ label, url }) => <a key={label} href={url} target="_blank" rel={outboundRel(url)} onMouseDown={(event) => event.preventDefault()} className="py-1 text-[11px] uppercase tracking-[.12em] underline underline-offset-4">{label}</a>)}
              </div>
            </div>
          )}
          <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runSearch(query)} className="w-full bg-neutral-50 px-4 py-3 text-[11px] uppercase tracking-[.14em] text-neutral-800 hover:bg-neutral-100">
            See all results for &ldquo;{trimmedQuery}&rdquo;
          </button>
        </div>
      )}
    </div>
  )
}
