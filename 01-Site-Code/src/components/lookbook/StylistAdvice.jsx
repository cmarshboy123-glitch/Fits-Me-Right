import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLookBook } from '../../context/LookBookContext'
import { CONSULTATION_STATUS, ENDED_BY } from '../../data/stylists'
import { BriefFields, BriefSummary, PieceCard, emptyBrief, linkButton } from '../stylists/parts'
import { FormMessage } from '../AuthForm'
import { primaryButton, textButton } from './shared'

// Consultations with stylists, shown at the top of the Styling advice tab for signed-in shoppers. These live on the
// server (the stylist writes them), not in the Look Book itself; "Save to my notes" copies one into the shopper's
// own advice, which they keep even if the stylist later deletes their account.
const dateOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)) : '')

function Consultation({ consultation, onChange }) {
  const { authApi } = useAuth()
  const { advice, addAdvice } = useLookBook()
  const [editing, setEditing] = useState(false)
  const [brief, setBrief] = useState({ ...emptyBrief, ...consultation.brief })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const open = ['requested', 'active'].includes(consultation.status)
  const name = consultation.stylist?.displayName || 'Your stylist'
  const savedIds = new Set(advice.map((note) => note.stylistNoteId).filter(Boolean))

  const end = async () => {
    const words = consultation.status === 'active' ? `Stop sharing your Look Book with ${name}? Their notes stay here.` : `Withdraw your request to ${name}?`
    if (!window.confirm(words)) return
    setBusy(true)
    try {
      const { consultation: updated } = await authApi(`/api/consultations/${consultation.id}/end`, { method: 'POST' })
      onChange(updated)
    } catch (failure) {
      setError({ text: failure.message })
    } finally {
      setBusy(false)
    }
  }
  const saveBrief = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { consultation: updated } = await authApi(`/api/consultations/${consultation.id}/brief`, { method: 'PUT', body: { brief } })
      onChange(updated)
      setEditing(false)
    } catch (failure) {
      setError({ text: failure.message, field: failure.field })
    } finally {
      setBusy(false)
    }
  }
  const keep = (note) => addAdvice({ title: note.title || '', text: note.text, source: name, occasion: note.occasion || '', stylistNoteId: `stylist-${note.id}` })

  return (
    <article className="border border-neutral-300 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="font-serif text-2xl">{consultation.stylist?.listed ? <Link to={`/stylists/${consultation.stylist.id}`} className="hover:underline hover:underline-offset-4">{name}</Link> : name}</h3>
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{CONSULTATION_STATUS[consultation.status]}{!open && consultation.endedBy ? ` ${ENDED_BY[consultation.endedBy] || ''}` : ''} · asked {dateOf(consultation.createdAt)}</p>
      </div>
      <p className="mt-2 text-[13px] leading-5 text-neutral-600">
        {consultation.status === 'requested' && `Waiting for ${name} to accept. Nothing from your Look Book is shared yet.`}
        {consultation.status === 'active' && `${name} can see your brief and your looks, purchases and wishlist (not your own notes) until you stop sharing.`}
        {consultation.status === 'declined' && `${name} couldn’t take this on. Nothing was shared.`}
        {consultation.status === 'ended' && `${name} can no longer see your Look Book.`}
      </p>
      <FormMessage>{error && !['name', 'sizes', 'preferences', 'goal'].includes(error.field) ? error.text : null}</FormMessage>

      {editing ? (
        <form onSubmit={saveBrief} className="mt-5 grid gap-4">
          <BriefFields brief={brief} setBrief={setBrief} error={error} />
          <div className="flex flex-wrap items-center gap-5">
            <button type="submit" disabled={busy} className={primaryButton}>Save brief</button>
            <button type="button" onClick={() => { setEditing(false); setBrief({ ...emptyBrief, ...consultation.brief }) }} className={textButton}>Cancel</button>
          </div>
        </form>
      ) : (
        <details className="mt-4 group">
          <summary className="min-h-11 cursor-pointer list-none py-2 text-[11px] font-semibold uppercase tracking-[.16em] underline decoration-neutral-300 underline-offset-[6px]">Your brief</summary>
          <div className="mt-3 border-l-2 border-neutral-200 pl-4"><BriefSummary brief={consultation.brief} /></div>
        </details>
      )}

      {open && !editing && (
        <div className="mt-2 flex flex-wrap gap-x-6">
          <button type="button" onClick={() => setEditing(true)} className={textButton}>Update brief</button>
          <button type="button" disabled={busy} onClick={end} className={textButton}>{consultation.status === 'active' ? 'Stop sharing' : 'Withdraw request'}</button>
        </div>
      )}

      {consultation.notes.length > 0 && (
        <div className="mt-6 grid gap-4 border-t border-neutral-200 pt-6">
          {consultation.notes.map((note) => (
            <div key={note.id}>
              <h4 className="font-serif text-xl">{note.title || 'Styling note'}</h4>
              <p className="mt-2 whitespace-pre-line text-[14px] leading-6 text-neutral-700">{note.text}</p>
              {note.pieces.length > 0 && <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{note.pieces.map((piece) => <PieceCard key={piece.id} piece={piece} />)}</div>}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{[`From ${name}`, note.occasion, dateOf(note.createdAt)].filter(Boolean).join(' · ')}</p>
                {savedIds.has(`stylist-${note.id}`)
                  ? <span className="inline-flex min-h-11 items-center gap-1.5 text-[11px] uppercase tracking-[.14em] text-neutral-500"><Check size={14} /> In your notes</span>
                  : <button type="button" onClick={() => keep(note)} className={textButton}>Save to my notes</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  )
}

export default function StylistAdvice() {
  const { user, authApi } = useAuth()
  const [consultations, setConsultations] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return
    authApi('/api/consultations').then(({ consultations: list }) => setConsultations(list)).catch((failure) => { setError(failure.status === 404 ? null : failure.message); setConsultations([]) })
  }, [user, authApi])

  if (!user) {
    return (
      <div className="mb-10 border border-neutral-200 bg-[#F7F6F4] p-5 text-center sm:p-6">
        <p className="text-[14px] leading-6">Want a second opinion? <Link to="/stylists" className="font-semibold underline underline-offset-4">Find a stylist</Link> who dresses your body type. Their advice and suggested pieces arrive here.</p>
      </div>
    )
  }
  if (consultations === null) return <p className="mb-10 text-center text-sm text-neutral-500" role="status">Checking for advice from stylists…</p>

  const update = (updated) => setConsultations((list) => list.map((item) => (item.id === updated.id ? updated : item)))
  return (
    <div className="mb-12">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[.2em]">Your stylists</p>
        <Link to="/stylists" className={linkButton}>{consultations.length ? 'Find another stylist' : 'Find a stylist'}</Link>
      </div>
      <FormMessage>{error}</FormMessage>
      {consultations.length === 0
        ? <p className="text-sm leading-6 text-neutral-600">No stylist yet. Ask one for help and their advice and suggested pieces will appear here.</p>
        : <div className="grid gap-4">{consultations.map((consultation) => <Consultation key={consultation.id} consultation={consultation} onChange={update} />)}</div>}
    </div>
  )
}
