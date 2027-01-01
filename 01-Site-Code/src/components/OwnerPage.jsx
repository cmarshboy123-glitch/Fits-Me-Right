import { useEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { eyebrow, linkButton } from './stylists/parts'

const pages = [['Orders', '/owner/orders'], ['Emails', '/owner/emails'], ['Stylists', '/owner/stylists']]

// Shared frame for the owner's pages. The server checks the owner on every call; this only hides the page from others.
export default function OwnerPage({ title, intro, children }) {
  const { user, status } = useAuth()
  const { pathname } = useLocation()
  useEffect(() => { document.title = `${title} | Fits Me Right` }, [title])
  if (!user && status !== 'checking') return <Navigate to="/sign-in" replace state={{ from: pathname }} />
  if (!user) return null
  if (user.ownerUnproven) return <section className="mx-auto min-h-[60vh] max-w-xl px-4 py-20 text-center"><h1 className="font-serif text-3xl">One step first.</h1><p className="mt-4 text-sm leading-6 text-neutral-600">To open the owner pages, prove this email address is yours: sign out, choose “Forgotten your password?” and use the link we email you.</p><Link to="/account" className={`${linkButton} mt-3`}>Your account</Link></section>
  if (!user.owner) return <section className="mx-auto min-h-[60vh] max-w-xl px-4 py-20 text-center"><h1 className="font-serif text-3xl">This page is for the site owner.</h1><Link to="/" className={`${linkButton} mt-3`}>Home</Link></section>
  return (
    <section className="mx-auto min-h-[70vh] max-w-3xl px-4 py-14 lg:px-8 lg:py-20">
      <div className="text-center">
        <p className={eyebrow}>Owner</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">{title}.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">{intro}</p>
        <nav aria-label="Owner pages" className="mt-4 flex flex-wrap justify-center gap-x-6">{pages.map(([label, to]) => <Link key={to} to={to} aria-current={to === pathname ? 'page' : undefined} className={linkButton}>{label}</Link>)}</nav>
      </div>
      {children}
    </section>
  )
}
