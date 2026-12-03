import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import ErrorBoundary from './ErrorBoundary'
import Header from './Header'
import Footer from './Footer'
import CookieConsent from './CookieConsent'
import HelpButton from './HelpButton'
import WishlistToast from './WishlistToast'
import { getPageMeta } from '../utils/pageTitle'

function setMeta(name, content) {
  let tag = document.head.querySelector(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.name = name
    document.head.appendChild(tag)
  }
  tag.content = content
}

// The first page after a full load always has the history key "default". When that load came from typing the
// address, a bookmark or a link on another site (not Back/Forward or a reload), positions and "load more" counts
// saved under "default" by an earlier visit in this tab belong to a different visit, so they are dropped and the
// page opens at the top. Coming back from a store's site with Back still restores the spot.
try {
  if (window.performance?.getEntriesByType?.('navigation')[0]?.type === 'navigate') {
    for (let i = window.sessionStorage.length - 1; i >= 0; i -= 1) {
      const key = window.sessionStorage.key(i)
      if (key && key.startsWith('fits-me-right:') && key.includes(':default:')) window.sessionStorage.removeItem(key)
    }
  }
} catch { /* storage unavailable */ }

export default function Layout() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const lastPath = useRef(location.pathname)
  // Which history entry is on screen now, so a scroll caused by moving to a new page is never saved as the old one's.
  const activeEntry = useRef(location.key)

  // Scrolling, handled by the site rather than the browser so it works with pages that fill in after loading:
  // - each history entry remembers where it was scrolled to;
  // - Back and Forward return to that spot (waiting briefly for the page to be tall enough);
  // - following a link to a different page starts at the top (instantly, not with the smooth-scroll animation);
  // - changing filters near the top of the same page leaves the scroll where it is.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  }, [])

  useEffect(() => {
    // location.key is "default" for the first page after a full load, so the address is part of the key too.
    const key = `fits-me-right:scroll:${location.key}:${location.pathname}${location.search}`
    let frame = 0
    const entry = location.key
    const onScroll = () => {
      if (frame || activeEntry.current !== entry) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        if (activeEntry.current !== entry) return
        try { window.sessionStorage.setItem(key, String(Math.round(window.scrollY))) } catch { /* storage unavailable */ }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (frame) window.cancelAnimationFrame(frame) }
  }, [location.key])

  useLayoutEffect(() => {
    activeEntry.current = location.key
    const pathChanged = lastPath.current !== location.pathname
    lastPath.current = location.pathname
    if (navigationType === 'POP') {
      let target = 0
      try { target = Number(window.sessionStorage.getItem(`fits-me-right:scroll:${location.key}:${location.pathname}${location.search}`)) || 0 } catch { /* storage unavailable */ }
      let tries = 0
      let timer = 0
      const attempt = () => {
        const room = document.documentElement.scrollHeight - window.innerHeight
        if (room >= target - 2 || tries >= 40) { window.scrollTo({ top: target, behavior: 'instant' }); return }
        tries += 1
        timer = window.setTimeout(attempt, 50)
      }
      attempt()
      return () => window.clearTimeout(timer)
    }
    // A new page starts at the top. On the same page (a new filter or category), go back up only if the visitor
    // was well down the old results, so a fresh list doesn't open in the middle.
    if (pathChanged || window.scrollY > 600) window.scrollTo({ top: 0, behavior: 'instant' })
    return undefined
  }, [location.key]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const { title, description, noindex } = getPageMeta(location.pathname)
    // The shop sets its own tab title from what's being browsed ("Women’s dresses", "Search: linen").
    if (!/^\/shop\b/.test(location.pathname)) document.title = title
    setMeta('description', description)
    // Private preview build: never let search engines index any page, whatever the route says.
    void noindex
    setMeta('robots', 'noindex, nofollow, noarchive')
  }, [location.pathname])

  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-black focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white">Skip to main content</a>
      <div className="bg-gold-400 px-4 py-1.5 text-center text-[11px] font-bold text-black">Private preview. This is not the public website yet. Please don’t share this link.</div>
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <HelpButton />
      <WishlistToast />
      <CookieConsent />
    </>
  )
}
