import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PROFILE_STATUS } from '../data/stylists'
import { eyebrow, linkButton } from '../components/stylists/parts'
import { FormMessage } from '../components/AuthForm'
import { field, smallLabel, textButton } from '../components/lookbook/shared'

// The owner's review of stylist applications. Only accounts listed in OWNER_EMAILS on the server can use it;
// the server checks that on every call, so this page only hides itself from everyone else.
const FILTERS = [['pending', 'Waiting'], ['approved', 'Live'], ['paused', 'Paused'], ['declined', 'Declined'], ['', 'All']]
const dateOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)) : '')

function Review({ stylist, onChange }) {
  const { authApi } = useAuth()
  const [note, setNote] = useState(stylist.reviewNote || '')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = async (status) => {
    if (status !== 'approved' && stylist.status === 'approved' && !window.confirm(`Hide ${stylist.displayName} from shoppers? Any open consultations will end and shoppers’ Look Books stop being shared with them.`)) return
    setBusy(true)
    setError(null)
    try {
      const { stylist: updated } = await authApi(`/api/owner/stylists/${stylist.id}/status`, { method: 'POST', body: { status, note } })
      onChange(updated)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <article className="border border-neutral-300 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-serif text-2xl">{stylist.displayName}</h2>
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{PROFILE_STATUS[stylist.status][0]} · applied {dateOf(stylist.createdAt)} · {stylist.consultations} {stylist.consultations === 1 ? 'consultation' : 'consultations'}</p>
      </div>
      <p className="mt-1 break-all text-[12px] text-neutral-500">Sign-in email (never shown to shoppers): {stylist.email}</p>
      <p className="mt-4 whitespace-pre-line text-[14px] leading-6 text-neutral-800">{stylist.bio}</p>
      <dl className="mt-4 grid gap-1 text-[13px] leading-5 text-neutral-700">
        <div><dt className="inline font-semibold">Dresses: </dt><dd className="inline">{stylist.dresses.join(', ')}</dd></div>
        <div><dt className="inline font-semibold">Specialties: </dt><dd className="inline">{stylist.specialties.join(', ')}</dd></div>
        {stylist.bodyTypes.length > 0 && <div><dt className="inline font-semibold">Body types: </dt><dd className="inline">{stylist.bodyTypes.join(', ')}</dd></div>}
        {stylist.location && <div><dt className="inline font-semibold">Based: </dt><dd className="inline">{stylist.location}</dd></div>}
        {stylist.website && <div><dt className="inline font-semibold">Website: </dt><dd className="inline"><a href={stylist.website} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">{stylist.website}</a> (check it’s really theirs)</dd></div>}
        <div><dt className="inline font-semibold">Pricing: </dt><dd className="inline">{stylist.pricingNote || 'Not stated'}</dd></div>
      </dl>
      <FormMessage>{error}</FormMessage>
      <label className="mt-5 block"><span className={smallLabel}>Note to the stylist (optional, sent with pause or decline)</span><input value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} className={field} /></label>
      <div className="mt-3 flex flex-wrap gap-x-6">
        {stylist.status !== 'approved' && <button type="button" disabled={busy} onClick={() => set('approved')} className={linkButton}>Approve and list</button>}
        {stylist.status === 'approved' && <button type="button" disabled={busy} onClick={() => set('paused')} className={textButton}>Pause</button>}
        {stylist.status !== 'declined' && <button type="button" disabled={busy} onClick={() => set('declined')} className={textButton}>Decline</button>}
      </div>
    </article>
  )
}

export default function OwnerStylists() {
  const { user, status, authApi } = useAuth()
  const [stylists, setStylists] = useState(null)
  const [filter, setFilter] = useState('pending')
  const [error, setError] = useState(null)

  useEffect(() => { document.title = 'Review stylists | Fits Me Right' }, [])
  useEffect(() => {
    if (!user?.owner) return
    authApi('/api/owner/stylists').then(({ stylists: list }) => setStylists(list)).catch((failure) => setError(failure.message))
  }, [user, authApi])

  if (!user && status !== 'checking') return <Navigate to="/sign-in" replace state={{ from: '/owner/stylists' }} />
  if (!user) return null
  if (!user.owner) {
    return (
      <section className="mx-auto min-h-[60vh] max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl">This page is for the site owner.</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">{user.ownerUnproven ? 'First prove this email address is yours: sign out, choose “Forgotten your password?” and use the link we email you.' : 'Owner accounts are set with OWNER_EMAILS on the server.'}</p>
        <Link to="/" className={`${linkButton} mt-3`}>Home</Link>
      </section>
    )
  }

  const shown = (stylists || []).filter((stylist) => !filter || stylist.status === filter)
  const count = (key) => (stylists || []).filter((stylist) => !key || stylist.status === key).length
  return (
    <section className="mx-auto min-h-[70vh] max-w-3xl px-4 py-14 lg:px-8 lg:py-20">
      <div className="text-center">
        <p className={eyebrow}>Owner</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">Stylist applications.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">Only approved stylists are shown to shoppers. Read each profile and check their website or portfolio is really theirs before approving. Pausing or declining hides them at once and ends their open consultations.</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-x-6" role="group" aria-label="Show">
        {FILTERS.map(([key, label]) => <button key={key || 'all'} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`min-h-11 text-[11px] uppercase tracking-[.16em] underline-offset-[6px] ${filter === key ? 'font-semibold underline' : 'text-neutral-500 hover:text-black'}`}>{label} ({count(key)})</button>)}
      </div>
      <div className="mt-6"><FormMessage>{error}</FormMessage></div>
      {stylists === null && !error ? <p className="mt-8 text-center text-sm text-neutral-500" role="status">Loading…</p>
        : shown.length === 0 ? <p className="mt-8 text-center text-sm text-neutral-600">Nothing here.</p>
          : <div className="mt-6 grid gap-4">{shown.map((stylist) => <Review key={stylist.id} stylist={stylist} onChange={(updated) => setStylists((list) => list.map((item) => (item.id === updated.id ? updated : item)))} />)}</div>}
    </section>
  )
}
