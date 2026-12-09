import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BODY_TYPES, CONSULTATION_STATUS, DRESSES, PROFILE_STATUS, SPECIALTIES } from '../data/stylists'
import { ChipPicker, FieldError, eyebrow, linkButton } from '../components/stylists/parts'
import { FormMessage } from '../components/AuthForm'
import { field, primaryButton, smallLabel, textButton } from '../components/lookbook/shared'

const emptyProfile = { displayName: '', bio: '', specialties: [], bodyTypes: [], dresses: [], location: '', website: '', pricingNote: '', acceptingNew: true }
const dateOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)) : '')

function ProfileForm({ initial, onSaved, onCancel }) {
  const { authApi } = useAuth()
  const [form, setForm] = useState({ ...emptyProfile, ...initial, location: initial?.location || '', website: initial?.website || '', pricingNote: initial?.pricingNote || '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const types = form.dresses.length ? form.dresses.flatMap((who) => BODY_TYPES[who]) : [...BODY_TYPES.Women, ...BODY_TYPES.Men]
  const err = (name) => (error?.field === name ? error.text : null)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { profile } = await authApi('/api/stylist/me', { method: 'PUT', body: { ...form, bodyTypes: form.bodyTypes.filter((type) => types.includes(type)) } })
      onSaved(profile)
    } catch (failure) {
      setError({ text: failure.message, field: failure.field })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 border border-neutral-300 bg-white p-5 sm:p-6">
      <FormMessage>{error && !['displayName', 'bio', 'specialties', 'dresses', 'website', 'location', 'pricingNote'].includes(error.field) ? error.text : null}</FormMessage>
      <label><span className={smallLabel}>Your name as shoppers will see it (required)</span><input value={form.displayName} onChange={set('displayName')} required maxLength={60} placeholder="Your name or studio name" className={field} /><FieldError>{err('displayName')}</FieldError></label>
      <label><span className={smallLabel}>Introduce yourself (required)</span><textarea value={form.bio} onChange={set('bio')} required rows={6} maxLength={1200} placeholder="Your experience, your approach, who you love working with. Please only describe experience you really have." className={`${field} py-2.5`} /><span className="mt-1 block text-right text-[11px] text-neutral-500">{form.bio.length}/1200</span><FieldError>{err('bio')}</FieldError></label>
      <ChipPicker label="Who you dress" options={DRESSES} value={form.dresses} onChange={(dresses) => setForm((current) => ({ ...current, dresses }))} error={err('dresses')} />
      <ChipPicker label="Specialties" options={SPECIALTIES} value={form.specialties} max={6} onChange={(specialties) => setForm((current) => ({ ...current, specialties }))} error={err('specialties')} />
      <ChipPicker label="Body types you love to dress (optional)" options={[...new Set(types)]} value={form.bodyTypes.filter((type) => types.includes(type))} onChange={(bodyTypes) => setForm((current) => ({ ...current, bodyTypes }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={smallLabel}>Where you’re based (optional)</span><input value={form.location} onChange={set('location')} maxLength={80} placeholder="City, or “Online”" className={field} /><FieldError>{err('location')}</FieldError></label>
        <label><span className={smallLabel}>Your website or portfolio (optional)</span><input value={form.website} onChange={set('website')} maxLength={200} inputMode="url" placeholder="yourstudio.com" className={field} /><FieldError>{err('website')}</FieldError></label>
      </div>
      <label><span className={smallLabel}>Pricing, in your words (optional)</span><input value={form.pricingNote} onChange={set('pricingNote')} maxLength={300} placeholder="e.g. Free first consultation, then $40 per session, arranged with me directly" className={field} />
        <span className="mt-1 block text-[11px] leading-4 text-neutral-500">Fits Me Right takes no payment and no commission. Any fee is arranged between you and the shopper.</span><FieldError>{err('pricingNote')}</FieldError>
      </label>
      <label className="flex items-start gap-3 text-[13px] leading-5 text-neutral-700">
        <input type="checkbox" checked={form.acceptingNew} onChange={(event) => setForm((current) => ({ ...current, acceptingNew: event.target.checked }))} className="mt-0.5 h-5 w-5 shrink-0 accent-black" />
        <span>I’m taking new clients (untick to stop new requests without hiding your profile)</span>
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={busy} className={`${primaryButton} min-h-12`}>{busy ? 'Saving…' : initial ? 'Save profile' : 'Send application'}</button>
        {onCancel && <button type="button" onClick={onCancel} className={textButton}>Cancel</button>}
      </div>
      {!initial && <p className="text-[12px] leading-5 text-neutral-500">By applying you agree to the stylist section of our <Link to="/terms" className="underline underline-offset-2">Terms</Link>. We read every profile before it’s listed.</p>}
    </form>
  )
}

function Clients({ clients }) {
  if (!clients) return <p className="mt-4 text-sm text-neutral-500" role="status">Loading your clients…</p>
  if (!clients.length) return <p className="mt-4 text-sm leading-6 text-neutral-600">No requests yet. When a shopper asks for your help you’ll get an email, and the request will appear here.</p>
  const order = { requested: 0, active: 1, ended: 2, declined: 3 }
  const sorted = [...clients].sort((a, b) => order[a.status] - order[b.status])
  return (
    <ul className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">
      {sorted.map((client) => (
        <li key={client.id}>
          <Link to={`/stylist/clients/${client.id}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:bg-neutral-50 sm:px-2">
            <span className="min-w-0">
              <span className="font-serif text-xl">{client.brief?.name || 'Shopper'}</span>
              <span className="mt-1 block truncate text-[13px] text-neutral-600">{client.brief?.goal}</span>
            </span>
            <span className={`text-[10px] font-semibold uppercase tracking-[.16em] ${client.status === 'requested' ? 'text-black' : 'text-neutral-500'}`}>{client.status === 'requested' ? 'New request' : CONSULTATION_STATUS[client.status]} · {dateOf(client.createdAt)}{client.noteCount ? ` · ${client.noteCount} ${client.noteCount === 1 ? 'note' : 'notes'}` : ''}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function StylistDashboard() {
  const { user, status, authApi } = useAuth()
  const location = useLocation()
  const [profile, setProfile] = useState(undefined)
  const [clients, setClients] = useState(null)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

  useEffect(() => { document.title = 'For stylists | Fits Me Right' }, [])
  useEffect(() => {
    if (!user) return
    authApi('/api/stylist/me')
      .then(({ profile: found }) => {
        setProfile(found)
        if (found) authApi('/api/stylist/clients').then(({ clients: list }) => setClients(list)).catch((failure) => setError(failure.message))
      })
      .catch((failure) => { setError(failure.message); setProfile(null) })
  }, [user, authApi])

  const intro = (
    <div className="mx-auto max-w-2xl text-center">
      <p className={eyebrow}>For stylists</p>
      <h1 className="mt-3 font-serif text-3xl sm:text-4xl">{profile ? `Hello, ${profile.displayName}.` : 'Style with Fits Me Right.'}</h1>
      {!profile && <p className="mt-4 text-sm leading-6 text-neutral-600">Create a free profile and help shoppers dress for their body type and taste. When someone chooses you, you’ll see their brief, sizes and Look Book, and you can send them advice with pieces from every store in our catalogue. We read every application before it goes live, and we take no fee.</p>}
    </div>
  )

  if (!user) {
    return (
      <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        {intro}
        <div className="mx-auto mt-10 max-w-md border border-neutral-300 bg-white p-6 text-center">
          <p className="text-[15px] leading-6">{status === 'checking' ? 'Checking your sign-in…' : 'Start with a Fits Me Right account (an email address and a password), then fill in your stylist profile.'}</p>
          {status !== 'checking' && (
            <div className="mt-3 flex justify-center gap-x-6">
              <Link to="/sign-up" state={{ from: location.pathname }} className={linkButton}>Create an account</Link>
              <Link to="/sign-in" state={{ from: location.pathname }} className={linkButton}>Sign in</Link>
            </div>
          )}
        </div>
      </section>
    )
  }

  const statusInfo = profile ? PROFILE_STATUS[profile.status] : null
  return (
    <section className="mx-auto min-h-[70vh] max-w-3xl px-4 py-14 lg:px-8 lg:py-20">
      {intro}
      <div className="mt-10">
        <FormMessage>{error}</FormMessage>
        <FormMessage tone="ok">{notice}</FormMessage>
        {profile === undefined ? (
          <p className="text-center text-sm text-neutral-500" role="status">Loading…</p>
        ) : profile === null ? (
          <ProfileForm onSaved={(saved) => { setProfile(saved); setClients([]); setNotice('Application sent. We’ll email you when your profile is live.') }} />
        ) : (
          <>
            <div className="border border-neutral-300 bg-white p-5 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500">Profile status</p>
              <p className="mt-2 font-serif text-2xl">{statusInfo[0]}{profile.status === 'approved' && !profile.acceptingNew ? ', not taking new clients' : ''}</p>
              <p className="mt-2 text-sm leading-6 text-neutral-700">{statusInfo[1]}</p>
              {profile.reviewNote && profile.status !== 'approved' && <p className="mt-2 border-l-2 border-neutral-300 pl-3 text-sm leading-6 text-neutral-700">{profile.reviewNote}</p>}
              <div className="mt-3 flex flex-wrap gap-x-6">
                {profile.status === 'approved' && <Link to={`/stylists/${profile.id}`} className={linkButton}>See your public profile</Link>}
                {!editing && <button type="button" onClick={() => { setEditing(true); setNotice(null) }} className={linkButton}>Edit profile</button>}
              </div>
            </div>
            {editing && <div className="mt-6"><ProfileForm initial={profile} onSaved={(saved) => { setProfile(saved); setEditing(false); setNotice('Profile saved.') }} onCancel={() => setEditing(false)} /></div>}

            <div className="mt-12">
              <h2 className="text-[11px] font-semibold uppercase tracking-[.2em]">Your clients</h2>
              <Clients clients={clients} />
            </div>

            <p className="mt-12 text-[12px] leading-5 text-neutral-500">To stop being a stylist, delete your profile from <Link to="/account" className="underline underline-offset-2">your account</Link>. Shoppers’ Look Books are shared with you only while a consultation is active; please don’t copy or keep their details elsewhere.</p>
          </>
        )}
      </div>
    </section>
  )
}
