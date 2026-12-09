import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/authService'
import { BODY_TYPES, DRESSES } from '../data/stylists'
import { StylistCard, eyebrow, linkButton } from '../components/stylists/parts'
import { field, smallLabel } from '../components/lookbook/shared'

// The stylist directory: only profiles the owner has approved. Stylists are independent; the site takes no payment.
export default function Stylists() {
  const [stylists, setStylists] = useState(null)
  const [error, setError] = useState(null)
  const [dresses, setDresses] = useState('')
  const [bodyType, setBodyType] = useState('')

  useEffect(() => {
    document.title = 'Find a stylist | Fits Me Right'
    api('/api/stylists').then(({ stylists: list }) => setStylists(list)).catch((failure) => { setError(failure.message); setStylists([]) })
  }, [])

  const shown = useMemo(() => (stylists || []).filter((stylist) => (!dresses || stylist.dresses.includes(dresses)) && (!bodyType || stylist.bodyTypes.includes(bodyType))), [stylists, dresses, bodyType])
  const types = dresses ? BODY_TYPES[dresses] : [...new Set([...BODY_TYPES.Women, ...BODY_TYPES.Men])]

  return (
    <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className={eyebrow}>Find your fit</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">Find a stylist.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">Independent stylists who help you dress for your body and your taste. Tell one what you need, share your Look Book, and their advice and suggested pieces arrive in your Look Book. You can stop sharing whenever you like.</p>
        <p className="mt-2 text-[12px] leading-5 text-neutral-500">Fits Me Right takes no payment. Each stylist says on their profile whether they charge and how. <Link to="/help#stylists" className="underline underline-offset-4">How it works</Link></p>
      </div>

      <div className="mx-auto mt-10 grid max-w-xl gap-3 sm:grid-cols-2">
        <label><span className={smallLabel}>Dresses</span>
          <select value={dresses} onChange={(event) => { setDresses(event.target.value); setBodyType('') }} className={field}><option value="">Women & men</option>{DRESSES.map((value) => <option key={value} value={value}>{value}</option>)}</select>
        </label>
        <label><span className={smallLabel}>Body type</span>
          <select value={bodyType} onChange={(event) => setBodyType(event.target.value)} className={field}><option value="">Any</option>{types.map((value) => <option key={value} value={value}>{value}</option>)}</select>
        </label>
      </div>

      {stylists === null ? (
        <p className="mt-14 text-center text-sm text-neutral-500" role="status">Loading stylists…</p>
      ) : error ? (
        <p className="mx-auto mt-14 max-w-md text-center text-sm leading-6 text-neutral-600" role="alert">We couldn’t load the stylists just now. {error}</p>
      ) : shown.length === 0 ? (
        <div className="mx-auto mt-14 max-w-md text-center">
          <h2 className="font-serif text-2xl">{stylists.length ? 'No stylists match those choices.' : 'Our first stylists are on their way.'}</h2>
          <p className="mt-3 text-sm leading-6 text-neutral-600">{stylists.length ? 'Try another body type, or see everyone.' : 'We read every application before a stylist appears here. In the meantime, the Fit Guide has published tips for each body type.'}</p>
          {stylists.length ? <button type="button" onClick={() => { setDresses(''); setBodyType('') }} className={`${linkButton} mt-3`}>Show all stylists</button> : <Link to="/fit-guide" className={`${linkButton} mt-3`}>Open the Fit Guide</Link>}
        </div>
      ) : (
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((stylist) => <StylistCard key={stylist.id} stylist={stylist} />)}</div>
      )}

      <div className="mx-auto mt-20 max-w-xl border-t border-neutral-300 pt-10 text-center">
        <p className={eyebrow}>For stylists</p>
        <h2 className="mt-3 font-serif text-2xl">Help shoppers dress for their body.</h2>
        <p className="mt-3 text-sm leading-6 text-neutral-600">Create a free profile. We read each one before it goes live. Shoppers who choose you share their brief and Look Book, and you send advice and pieces from every store in our catalogue.</p>
        <Link to="/stylist" className={`${linkButton} mt-3`}>Apply as a stylist</Link>
      </div>
    </section>
  )
}
