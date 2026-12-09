import { ExternalLink, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/authService'
import { BriefFields, emptyBrief, eyebrow, initials, linkButton } from '../components/stylists/parts'
import { FormMessage } from '../components/AuthForm'
import { primaryButton } from '../components/lookbook/shared'

function RequestForm({ stylist }) {
  const { user, status, authApi } = useAuth()
  const location = useLocation()
  const [brief, setBrief] = useState(emptyBrief)
  const [share, setShare] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(null)
  const sentRef = useRef(null)
  // The confirmation is much shorter than the form, so bring it into view once it replaces the form.
  useEffect(() => { if (sent) sentRef.current?.scrollIntoView({ block: 'center' }) }, [sent])

  if (!user) {
    return (
      <div className="border border-neutral-300 bg-white p-5 sm:p-6">
        <p className="text-[15px] leading-6">{status === 'checking' ? 'Checking your sign-in…' : `Sign in to ask ${stylist.displayName} for help. Your account keeps your Look Book, which is what you share with a stylist.`}</p>
        {status !== 'checking' && (
          <div className="mt-3 flex flex-wrap gap-x-6">
            <Link to="/sign-in" state={{ from: location.pathname }} className={linkButton}>Sign in</Link>
            <Link to="/sign-up" state={{ from: location.pathname }} className={linkButton}>Create an account</Link>
          </div>
        )}
      </div>
    )
  }
  if (sent) {
    return (
      <div ref={sentRef} className="border border-neutral-300 bg-white p-5 sm:p-6" role="status">
        <h3 className="font-serif text-2xl">Request sent.</h3>
        <p className="mt-3 text-sm leading-6 text-neutral-700">{stylist.displayName} will get an email and can accept or decline. Nothing from your Look Book is shared until they accept. You can follow it, change your brief or withdraw it in your Look Book.</p>
        <Link to="/look-book?tab=advice" className={`${linkButton} mt-3`}>Go to Styling advice</Link>
      </div>
    )
  }
  if (!stylist.acceptingNew) return <p className="border border-neutral-300 bg-white p-5 text-sm leading-6">{stylist.displayName} isn’t taking new clients right now. <Link to="/stylists" className="underline underline-offset-4">See other stylists</Link></p>

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { consultation } = await authApi('/api/consultations', { method: 'POST', body: { stylistId: stylist.id, brief, share } })
      setSent(consultation)
    } catch (failure) {
      setError({ text: failure.message, field: failure.field })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 border border-neutral-300 bg-white p-5 sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[.2em]">Ask {stylist.displayName} for help</p>
      <FormMessage>{error && !['name', 'sizes', 'preferences', 'goal'].includes(error.field) ? error.text : null}</FormMessage>
      <BriefFields brief={brief} setBrief={setBrief} error={error} />
      <label className="flex items-start gap-3 text-[13px] leading-5 text-neutral-700">
        <input type="checkbox" checked={share} onChange={(event) => setShare(event.target.checked)} required className="mt-0.5 h-5 w-5 shrink-0 accent-black" />
        <span>If {stylist.displayName} accepts, share this brief and my Look Book’s <strong>looks, purchases and wishlist</strong> with them (not my own styling notes). I can stop sharing at any time from my Look Book. They never see my email address.</span>
      </label>
      <button type="submit" disabled={busy} className={`${primaryButton} min-h-12`}>{busy ? 'Sending…' : 'Send request'}</button>
    </form>
  )
}

export default function StylistProfile() {
  const { id } = useParams()
  const [stylist, setStylist] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setStylist(null)
    setError(null)
    api(`/api/stylists/${encodeURIComponent(id)}`)
      .then(({ stylist: found }) => { setStylist(found); document.title = `${found.displayName}, stylist | Fits Me Right` })
      .catch((failure) => setError(failure.status === 404 ? 'This stylist isn’t listed at the moment.' : failure.message))
  }, [id])

  if (error) {
    return (
      <section className="mx-auto min-h-[60vh] max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl">{error}</h1>
        <Link to="/stylists" className={`${linkButton} mt-4`}>See all stylists</Link>
      </section>
    )
  }
  if (!stylist) return <p className="min-h-[60vh] py-20 text-center text-sm text-neutral-500" role="status">Loading…</p>

  const since = stylist.since ? new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(stylist.since)) : null
  return (
    <section className="mx-auto min-h-[70vh] max-w-5xl px-4 py-14 lg:px-8 lg:py-20">
      <Link to="/stylists" className="text-[11px] uppercase tracking-[.16em] text-neutral-500 underline-offset-4 hover:underline">All stylists</Link>
      <div className="mt-6 grid gap-10 md:grid-cols-[1fr_1.1fr]">
        <div>
          <span aria-hidden="true" className="grid h-20 w-20 place-items-center bg-[#F3F2EF] font-serif text-3xl">{initials(stylist.displayName)}</span>
          <p className={`${eyebrow} mt-6`}>Stylist</p>
          <h1 className="mt-2 font-serif text-4xl">{stylist.displayName}</h1>
          <p className="mt-2 text-[12px] uppercase tracking-[.14em] text-neutral-500">Dresses {stylist.dresses.join(' & ').toLowerCase()}{stylist.location && <span className="normal-case tracking-normal"> · <MapPin size={12} className="-mt-0.5 inline" /> {stylist.location}</span>}</p>
          <p className="mt-6 whitespace-pre-line text-[15px] leading-7 text-neutral-800">{stylist.bio}</p>
          <dl className="mt-8 grid gap-4 border-t border-neutral-200 pt-6 text-[14px]">
            <div><dt className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">Specialties</dt><dd className="mt-1">{stylist.specialties.join(' · ')}</dd></div>
            {stylist.bodyTypes.length > 0 && <div><dt className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">Body types they love to dress</dt><dd className="mt-1">{stylist.bodyTypes.join(', ')}</dd></div>}
            <div><dt className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">Pricing, in their words</dt><dd className="mt-1">{stylist.pricingNote || 'Not stated. Ask in your request.'}</dd></div>
            {stylist.website && <div><dt className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">Website</dt><dd><a href={stylist.website} target="_blank" rel="noopener noreferrer nofollow ugc" className={linkButton}>{stylist.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} <ExternalLink size={12} /></a></dd></div>}
          </dl>
          <p className="mt-6 text-[12px] leading-5 text-neutral-500">{since ? `Listed since ${since}. ` : ''}Stylists are independent, not employed by Fits Me Right. We read every profile before it goes live but can’t check qualifications. Fits Me Right takes no payment; anything a stylist charges is between you and them.</p>
        </div>
        <div><RequestForm stylist={stylist} /></div>
      </div>
    </section>
  )
}
