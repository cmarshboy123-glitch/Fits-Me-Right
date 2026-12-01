import { Outlet, useLocation } from 'react-router-dom'
import { Suspense, useEffect } from 'react'
import ErrorBoundary from './ErrorBoundary'
import Header from './Header'
import Footer from './Footer'
import CookieConsent from './CookieConsent'
import HelpButton from './HelpButton'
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

export default function Layout() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    const { title, description, noindex } = getPageMeta(location.pathname)
    document.title = title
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
      <CookieConsent />
    </>
  )
}
