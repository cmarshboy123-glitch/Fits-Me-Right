import { Lightbulb, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLookBook } from '../../context/LookBookContext'
import { dateOf, field, occasions, primaryButton, smallLabel, textButton } from './shared'
import StylistAdvice from './StylistAdvice'

// Styling advice the shopper wants to keep: from a stylist, a friend, a fitting room, or their own rules.
// Each note can be tied to an occasion and to one of their purchases. Everything here is written by the shopper.
const sources = ['Me', 'A stylist', 'A friend', 'Family', 'A store assistant', 'Something I read']
const emptyNote = (purchaseId = '') => ({ title: '', text: '', source: '', occasion: '', purchaseId })

function AdviceForm({ initial, submitLabel, onSubmit, onCancel, autoFocus }) {
  const { purchases } = useLookBook()
  const [form, setForm] = useState(initial)
  const textRef = useRef(null)
  useEffect(() => { if (autoFocus) textRef.current?.focus() }, [autoFocus])
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.text.trim()) return
    onSubmit({ ...form, title: form.title.trim(), text: form.text.trim(), source: form.source.trim(), purchaseId: form.purchaseId || null })
  }
  return (
    <form onSubmit={submit} className="grid gap-3">
      <label><span className={smallLabel}>Title</span><input value={form.title} onChange={set('title')} maxLength={80} placeholder="e.g. Tuck the front only" className={field} /></label>
      <label><span className={smallLabel}>The advice (required)</span><textarea ref={textRef} required value={form.text} onChange={set('text')} rows={3} maxLength={1000} placeholder="What to wear it with, how to fit it, what to avoid…" className={`${field} py-2.5`} /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label><span className={smallLabel}>From</span>
          <input value={form.source} onChange={set('source')} list="advice-sources" maxLength={60} placeholder="Who said it" className={field} />
          <datalist id="advice-sources">{sources.map((name) => <option key={name} value={name} />)}</datalist>
        </label>
        <label><span className={smallLabel}>Occasion</span>
          <select value={form.occasion} onChange={set('occasion')} className={field}><option value="">Any</option>{occasions.map((name) => <option key={name} value={name}>{name}</option>)}</select>
        </label>
        <label><span className={smallLabel}>For a piece I bought</span>
          <select value={form.purchaseId || ''} onChange={set('purchaseId')} className={field}>
            <option value="">None in particular</option>
            {purchases.map((purchase) => <option key={purchase.id} value={purchase.id}>{purchase.name || 'Untitled purchase'}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={primaryButton}>{submitLabel === 'Save' ? null : <Plus size={16} />} {submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} className={textButton}>Cancel</button>}
      </div>
    </form>
  )
}

function AdviceCard({ note }) {
  const { purchases, updateAdvice, deleteAdvice } = useLookBook()
  const [editing, setEditing] = useState(false)
  const piece = purchases.find((purchase) => purchase.id === note.purchaseId)
  const meta = [note.source && `From ${note.source}`, note.occasion, piece && `For: ${piece.name || 'a purchase'}`, dateOf(note.createdAt)].filter(Boolean)

  if (editing) {
    return (
      <article className="border border-neutral-900 bg-white p-4 sm:p-5">
        <AdviceForm initial={{ ...emptyNote(), ...note, purchaseId: note.purchaseId || '' }} submitLabel="Save" onSubmit={(fields) => { updateAdvice(note.id, fields); setEditing(false) }} onCancel={() => setEditing(false)} />
      </article>
    )
  }
  return (
    <article className="flex flex-col border border-neutral-200 bg-white p-5">
      <h3 className="font-serif text-xl">{note.title || 'Styling note'}</h3>
      <p className="mt-3 whitespace-pre-line text-[14px] leading-6 text-neutral-700">{note.text}</p>
      {meta.length > 0 && <p className="mt-4 text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{meta.join(' · ')}</p>}
      <div className="mt-auto flex gap-6 pt-3">
        <button type="button" onClick={() => setEditing(true)} className={textButton}><Pencil size={14} /> Edit</button>
        <button type="button" onClick={() => { if (window.confirm('Delete this styling note? This can’t be undone.')) deleteAdvice(note.id) }} className={textButton}><Trash2 size={14} /> Delete</button>
      </div>
    </article>
  )
}

export default function Advice({ preselectPurchase }) {
  const { advice, addAdvice } = useLookBook()
  const [filter, setFilter] = useState('')
  const initial = useRef(emptyNote(preselectPurchase || ''))
  const [formKey, setFormKey] = useState(0)
  const used = occasions.filter((name) => advice.some((note) => note.occasion === name))
  const shown = filter ? advice.filter((note) => note.occasion === filter) : advice

  return (
    <div className="mx-auto max-w-5xl">
      <StylistAdvice />
      <div className="border border-neutral-300 bg-white p-4 sm:p-5">
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-[.2em]">Save a piece of styling advice</p>
        <AdviceForm key={formKey} initial={initial.current} autoFocus={Boolean(preselectPurchase)} submitLabel="Save advice" onSubmit={(fields) => { addAdvice(fields); initial.current = emptyNote(); setFormKey((n) => n + 1) }} />
      </div>

      {advice.length === 0 ? (
        <div className="mx-auto mt-12 max-w-md text-center">
          <Lightbulb size={36} strokeWidth={1.2} className="mx-auto text-neutral-400" />
          <h2 className="mt-4 text-2xl">No advice saved yet.</h2>
          <p className="mt-3 text-sm leading-6 text-neutral-600">Keep the tips worth remembering: what a stylist told you, the hem length that works, the colours that suit you. Tie a note to a purchase and it shows on that piece too.</p>
        </div>
      ) : (
        <>
          {used.length > 1 && (
            <div className="mt-10 flex flex-wrap gap-x-5 gap-y-1" role="group" aria-label="Show advice for">
              {['', ...used].map((name) => (
                <button key={name || 'all'} type="button" onClick={() => setFilter(name)} aria-pressed={filter === name} className={`min-h-11 text-[11px] uppercase tracking-[.16em] underline-offset-[6px] ${filter === name ? 'font-semibold underline' : 'text-neutral-500 hover:text-black'}`}>{name || 'All'}</button>
              ))}
            </div>
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((note) => <AdviceCard key={note.id} note={note} />)}</div>
        </>
      )}
    </div>
  )
}
