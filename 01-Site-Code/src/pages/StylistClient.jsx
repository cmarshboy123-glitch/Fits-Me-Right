import { Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { snapshot } from '../context/LookBookContext'
import { getRealProducts } from '../services/catalogService'
import { searchCatalog } from '../utils/searchIntent'
import { formatPrice } from '../utils/currency'
import { CONSULTATION_STATUS, ENDED_BY } from '../data/stylists'
import { BriefSummary, PieceCard, eyebrow, linkButton } from '../components/stylists/parts'
import { FormMessage } from '../components/AuthForm'
import { field, fitWords, occasions, primaryButton, ratingWords, smallLabel, textButton } from '../components/lookbook/shared'
import { photoProps } from '../utils/photos'

const dateOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)) : '')
const MAX_PIECES = 8

// Search the same catalogue shoppers see (one search engine for every page) and pick pieces to suggest.
function PiecePicker({ pieces, setPieces }) {
  const [catalog, setCatalog] = useState(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  useEffect(() => { getRealProducts().then(setCatalog).catch(() => setCatalog([])) }, [])
  const search = (event) => {
    event.preventDefault()
    if (!catalog || !query.trim()) return
    setResults(searchCatalog(catalog, query).results.filter((product) => product.productUrl).slice(0, 12))
  }
  const chosen = new Set(pieces.map((piece) => String(piece.id)))
  return (
    <div className="grid gap-3">
      <div className="flex gap-2">
        <label className="min-w-0 flex-1"><span className="sr-only">Search the catalogue</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') search(event) }} placeholder={catalog ? 'Search every store, e.g. “wrap dress navy”' : 'Loading the catalogue…'} disabled={!catalog} className={field} />
        </label>
        <button type="button" onClick={search} disabled={!catalog} className="grid min-h-11 w-12 place-items-center border border-neutral-900" aria-label="Search"><Search size={17} /></button>
      </div>
      {results.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {results.map((product) => {
            const on = chosen.has(String(product.id))
            return (
              <li key={product.id}>
                <button type="button" aria-pressed={on} disabled={!on && pieces.length >= MAX_PIECES} onClick={() => setPieces(on ? pieces.filter((piece) => String(piece.id) !== String(product.id)) : [...pieces, snapshot(product)])} className={`block w-full border text-left disabled:opacity-40 ${on ? 'border-neutral-950 ring-1 ring-neutral-950' : 'border-neutral-200'}`}>
                  <span className="block aspect-[3/4] bg-[#F3F2EF]">{product.imageUrl && <img {...photoProps(product.imageUrl, '200px')} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-2 mix-blend-multiply" />}</span>
                  <span className="block truncate px-2 pt-1.5 text-[10px] uppercase tracking-[.12em] text-neutral-500">{product.vendor}</span>
                  <span className="block truncate px-2 pb-1.5 text-[11px] font-medium">{product.name}</span>
                  <span className="block px-2 pb-2 text-[11px]">{formatPrice(product)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {pieces.length > 0 && (
        <div>
          <p className={smallLabel}>Suggested pieces ({pieces.length} of {MAX_PIECES})</p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{pieces.map((piece) => <PieceCard key={piece.id} piece={piece} onRemove={() => setPieces(pieces.filter((item) => item.id !== piece.id))} />)}</div>
        </div>
      )}
    </div>
  )
}

function NoteForm({ clientId, onAdded }) {
  const { authApi } = useAuth()
  const [form, setForm] = useState({ title: '', text: '', occasion: '' })
  const [pieces, setPieces] = useState([])
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { note } = await authApi(`/api/stylist/clients/${clientId}/notes`, { method: 'POST', body: { ...form, pieces } })
      onAdded(note)
      setForm({ title: '', text: '', occasion: '' })
      setPieces([])
      setPicking(false)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-4 border border-neutral-300 bg-white p-5 sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[.2em]">Write a note</p>
      <FormMessage>{error}</FormMessage>
      <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
        <label><span className={smallLabel}>Title</span><input value={form.title} onChange={set('title')} maxLength={80} placeholder="e.g. Your work capsule" className={field} /></label>
        <label><span className={smallLabel}>Occasion</span><select value={form.occasion} onChange={set('occasion')} className={field}><option value="">Any</option>{occasions.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      </div>
      <label><span className={smallLabel}>Your advice (required)</span><textarea value={form.text} onChange={set('text')} required rows={5} maxLength={2000} placeholder="What suits their shape and why, what to look for, what to pair it with…" className={`${field} py-2.5`} /></label>
      {picking ? <PiecePicker pieces={pieces} setPieces={setPieces} /> : <button type="button" onClick={() => setPicking(true)} className={`${linkButton} justify-self-start`}>Suggest pieces from the catalogue</button>}
      <p className="text-[11px] leading-4 text-neutral-500">The shopper gets an email that you’ve left a note. Prices shown are the stores’ prices as of the date on each piece.</p>
      <button type="submit" disabled={busy} className={`${primaryButton} min-h-12 justify-self-start`}>{busy ? 'Sending…' : 'Send note'}</button>
    </form>
  )
}

function SharedLookBook({ lookBook, updatedAt }) {
  const { looks, purchases, wishlist } = lookBook
  const empty = !looks.length && !purchases.length && !wishlist.length
  return (
    <div>
      <h2 className="text-[11px] font-semibold uppercase tracking-[.2em]">Their Look Book</h2>
      <p className="mt-1 text-[12px] text-neutral-500">Shared with you while this consultation is active.{updatedAt ? ` Last changed ${dateOf(updatedAt)}.` : ''}</p>
      {empty && <p className="mt-4 text-sm leading-6 text-neutral-600">Nothing saved yet. Their looks, purchases and wishlist will appear here as they add them.</p>}
      {looks.map((look) => (
        <div key={look.id} className="mt-6 border-t border-neutral-200 pt-5">
          <p className="font-serif text-xl">{look.name || 'Untitled look'}{look.occasion && <span className="ml-2 font-sans text-[10px] uppercase tracking-[.16em] text-neutral-500">{look.occasion}</span>}</p>
          {look.note && <p className="mt-1 text-[13px] leading-5 text-neutral-600">{look.note}</p>}
          {Array.isArray(look.items) && look.items.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {look.items.map((item) => (
                <div key={item.product?.id}>
                  <PieceCard piece={item.product || {}} plain />
                  <p className="mt-1 text-[11px] leading-4 text-neutral-600">{[item.size && `Size ${item.size}`, item.fit && fitWords[item.fit], item.rating > 0 && ratingWords[item.rating]].filter(Boolean).join(' · ')}</p>
                  {item.note && <p className="mt-1 text-[11px] leading-4 text-neutral-500">“{item.note}”</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {purchases.length > 0 && (
        <div className="mt-8 border-t border-neutral-200 pt-5">
          <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">Purchases ({purchases.length})</p>
          <ul className="mt-3 grid gap-3">
            {purchases.map((purchase) => (
              <li key={purchase.id} className="text-[13px] leading-5">
                <span className="font-medium">{purchase.name || 'Untitled purchase'}</span>{purchase.store && <span className="text-neutral-500"> from {purchase.store}</span>}
                <span className="block text-[12px] text-neutral-600">{[purchase.size && `Size ${purchase.size}`, purchase.fit && fitWords[purchase.fit], purchase.rating > 0 && ratingWords[purchase.rating], purchase.boughtOn && `bought ${dateOf(purchase.boughtOn)}`].filter(Boolean).join(' · ')}</span>
                {purchase.note && <span className="block text-[12px] text-neutral-500">“{purchase.note}”</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {wishlist.length > 0 && (
        <div className="mt-8 border-t border-neutral-200 pt-5">
          <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">Wishlist ({wishlist.length})</p>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">{wishlist.map((item) => <PieceCard key={item.id} piece={item} plain />)}</div>
        </div>
      )}
    </div>
  )
}

export default function StylistClient() {
  const { id } = useParams()
  const { user, status, authApi } = useAuth()
  const [client, setClient] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    authApi(`/api/stylist/clients/${encodeURIComponent(id)}`).then(({ client: found }) => { setClient(found); document.title = `${found.brief?.name || 'Client'} | Fits Me Right` }).catch((failure) => setError(failure.message))
  }, [id, user, authApi])

  if (!user && status !== 'checking') return <Navigate to="/sign-in" replace state={{ from: `/stylist/clients/${id}` }} />
  if (error && !client) return <section className="mx-auto min-h-[60vh] max-w-xl px-4 py-20 text-center"><h1 className="font-serif text-3xl">{error}</h1><Link to="/stylist" className={`${linkButton} mt-4`}>Back to your clients</Link></section>
  if (!client) return <p className="min-h-[60vh] py-20 text-center text-sm text-neutral-500" role="status">Loading…</p>

  const act = async (action) => {
    if (action === 'end' && !window.confirm(`End this consultation? ${client.brief?.name || 'The shopper'}’s Look Book will stop being shared with you. Your notes stay with them.`)) return
    setBusy(true)
    setError(null)
    try {
      const { client: updated } = await authApi(`/api/stylist/clients/${client.id}/${action}`, { method: 'POST' })
      setClient(updated)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  const removeNote = async (noteId) => {
    if (!window.confirm('Delete this note? The shopper will no longer see it, unless they already saved a copy to their own notes.')) return
    try {
      await authApi(`/api/stylist/clients/${client.id}/notes/${noteId}`, { method: 'DELETE' })
      setClient((current) => ({ ...current, notes: current.notes.filter((note) => note.id !== noteId) }))
    } catch (failure) {
      setError(failure.message)
    }
  }

  return (
    <section className="mx-auto min-h-[70vh] max-w-5xl px-4 py-14 lg:px-8 lg:py-20">
      <Link to="/stylist" className="text-[11px] uppercase tracking-[.16em] text-neutral-500 underline-offset-4 hover:underline">Your clients</Link>
      <p className={`${eyebrow} mt-6`}>{CONSULTATION_STATUS[client.status]}{client.endedBy && client.status !== 'active' ? ` ${ENDED_BY[client.endedBy] || ''}` : ''} · asked {dateOf(client.createdAt)}</p>
      <h1 className="mt-2 font-serif text-4xl">{client.brief?.name || 'Shopper'}</h1>
      <div className="mt-6"><FormMessage>{error}</FormMessage></div>

      <div className="mt-6 border border-neutral-300 bg-white p-5 sm:p-6">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500">Their brief</p>
        <BriefSummary brief={client.brief || {}} />
        <div className="mt-5 flex flex-wrap items-center gap-5">
          {client.status === 'requested' && <>
            <button type="button" disabled={busy} onClick={() => act('accept')} className={`${primaryButton} min-h-12`}>Accept and see their Look Book</button>
            <button type="button" disabled={busy} onClick={() => act('decline')} className={textButton}>Decline</button>
          </>}
          {client.status === 'active' && <button type="button" disabled={busy} onClick={() => act('end')} className={textButton}>End consultation</button>}
        </div>
        {client.status === 'requested' && <p className="mt-3 text-[12px] leading-5 text-neutral-500">They’ll get an email either way. Their Look Book is shared with you only after you accept.</p>}
      </div>

      {client.status === 'active' && client.lookBook && <div className="mt-12"><SharedLookBook lookBook={client.lookBook} updatedAt={client.lookBookUpdatedAt} /></div>}

      {(client.status === 'active' || client.notes.length > 0) && (
        <div className="mt-12">
          <h2 className="text-[11px] font-semibold uppercase tracking-[.2em]">Your notes</h2>
          {client.status === 'active' && <div className="mt-4"><NoteForm clientId={client.id} onAdded={(note) => setClient((current) => ({ ...current, notes: [note, ...current.notes] }))} /></div>}
          <div className="mt-6 grid gap-4">
            {client.notes.map((note) => (
              <article key={note.id} className="border border-neutral-200 bg-white p-5">
                <h3 className="font-serif text-xl">{note.title || 'Styling note'}</h3>
                <p className="mt-2 whitespace-pre-line text-[14px] leading-6 text-neutral-700">{note.text}</p>
                {note.pieces.length > 0 && <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">{note.pieces.map((piece) => <PieceCard key={piece.id} piece={piece} plain />)}</div>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{[note.occasion, dateOf(note.createdAt)].filter(Boolean).join(' · ')}</p>
                  <button type="button" onClick={() => removeNote(note.id)} className={textButton}><Trash2 size={14} /> Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
