import { ExternalLink, Heart, MapPin } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import { useWishlist } from '../../context/WishlistContext'
import { outboundRel } from '../../utils/affiliate'
import { formatPrice } from '../../utils/currency'
import { BODY_TYPES, BUDGETS, DRESSES } from '../../data/stylists'
import { field, occasions, smallLabel } from '../lookbook/shared'
import { photoProps } from '../../utils/photos'

export const linkButton = 'inline-flex min-h-11 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.16em] underline decoration-neutral-300 underline-offset-[6px] transition hover:decoration-neutral-950'
export const eyebrow = 'text-[11px] font-medium uppercase tracking-[.22em] text-neutral-500'

// Toggle buttons for picking several values from a short list.
export function ChipPicker({ label, options, value, onChange, max, error }) {
  const id = useId()
  const toggle = (option) => {
    if (value.includes(option)) onChange(value.filter((item) => item !== option))
    else if (!max || value.length < max) onChange([...value, option])
  }
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={smallLabel}>{label}{max ? ` (up to ${max})` : ''}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = value.includes(option)
          return <button key={option} type="button" aria-pressed={on} onClick={() => toggle(option)} className={`min-h-10 border px-3 text-[12px] transition ${on ? 'border-neutral-950 bg-neutral-950 text-white' : 'border-neutral-300 bg-white hover:border-neutral-900'}`}>{option}</button>
        })}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-[12px] leading-5 text-red-700">{error}</p>}
    </fieldset>
  )
}

export function FieldError({ children }) {
  return children ? <span className="mt-1.5 block text-[12px] leading-5 text-red-700">{children}</span> : null
}

export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join('') || '·'

export function StylistCard({ stylist }) {
  return (
    <article className="flex flex-col border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center bg-[#F3F2EF] font-serif text-xl">{initials(stylist.displayName)}</span>
        <div className="min-w-0">
          <h2 className="truncate font-serif text-2xl">{stylist.displayName}</h2>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">Dresses {stylist.dresses.join(' & ').toLowerCase()}{stylist.location && <span className="normal-case tracking-normal"> · <MapPin size={11} className="-mt-0.5 inline" /> {stylist.location}</span>}</p>
        </div>
      </div>
      <p className="mt-4 line-clamp-4 text-[14px] leading-6 text-neutral-700">{stylist.bio}</p>
      <p className="mt-4 text-[12px] leading-5 text-neutral-600">{stylist.specialties.join(' · ')}</p>
      {stylist.bodyTypes.length > 0 && <p className="mt-1 text-[12px] leading-5 text-neutral-500">Body types: {stylist.bodyTypes.join(', ')}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
        <Link to={`/stylists/${stylist.id}`} className={linkButton}>View profile</Link>
        {!stylist.acceptingNew && <span className="text-[11px] uppercase tracking-[.14em] text-neutral-500">Not taking new clients</span>}
      </div>
    </article>
  )
}

// A suggested catalogue piece inside a stylist's note. Prices carry their date, like everywhere else.
// `plain` hides the wishlist heart (a stylist looking at a client's pieces shouldn't save them to their own list).
export function PieceCard({ piece, onRemove, plain = false }) {
  const { isSaved, toggle } = useWishlist()
  const saved = isSaved?.(piece.id)
  const date = piece.verifiedAt ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${String(piece.verifiedAt).slice(0, 10)}T00:00:00Z`)) : null
  return (
    <div className="min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F3F2EF]">
        {piece.imageUrl && <img {...photoProps(piece.imageUrl, '(min-width: 1440px) 336px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 46vw')} alt={piece.name} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-3 mix-blend-multiply" />}
        {onRemove
          ? <button type="button" onClick={onRemove} className="absolute right-1 top-1 min-h-9 bg-white/90 px-2 text-[10px] font-semibold uppercase tracking-[.14em]">Remove</button>
          : !plain && toggle && <button type="button" onClick={() => toggle(piece)} aria-pressed={Boolean(saved)} aria-label={saved ? `Remove ${piece.name} from your wishlist` : `Save ${piece.name} to your wishlist`} className="absolute right-1 top-1 grid h-10 w-10 place-items-center"><Heart size={17} strokeWidth={1.4} className={saved ? 'fill-black' : ''} /></button>}
      </div>
      <p className="mt-2 truncate text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{piece.vendor || piece.brand}</p>
      <p className="mt-1 line-clamp-2 text-[12px] font-medium leading-snug">{piece.name}</p>
      {typeof piece.price === 'number' && <p className="mt-1 text-[12px] font-semibold">{formatPrice(piece)}{date && <span className="block text-[10px] font-normal uppercase tracking-wide text-neutral-500">price as of {date}</span>}</p>}
      {piece.productUrl && <a href={piece.productUrl} target="_blank" rel={outboundRel(piece.productUrl)} className={`${linkButton} text-[10px]`}>View at store <ExternalLink size={11} /></a>}
    </div>
  )
}

// The shopper's brief: what a stylist needs to know. Used when asking for a consultation and when updating it.
export const emptyBrief = { name: '', dresses: '', bodyType: '', sizes: '', preferences: '', budget: '', occasion: '', goal: '' }

export function BriefFields({ brief, setBrief, error }) {
  const set = (key) => (event) => setBrief((current) => ({ ...current, [key]: event.target.value, ...(key === 'dresses' ? { bodyType: '' } : {}) }))
  const types = brief.dresses ? BODY_TYPES[brief.dresses] : [...new Set([...BODY_TYPES.Women, ...BODY_TYPES.Men])]
  const err = (name) => (error?.field === name ? error.text : null)
  return (
    <div className="grid gap-4">
      <label><span className={smallLabel}>What should the stylist call you? (required)</span><input value={brief.name} onChange={set('name')} maxLength={40} required placeholder="A first name is enough" className={field} /><FieldError>{err('name')}</FieldError></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={smallLabel}>Shopping for</span>
          <select value={brief.dresses} onChange={set('dresses')} className={field}><option value="">Choose one</option>{DRESSES.map((value) => <option key={value} value={value}>{value}’s clothing</option>)}</select>
        </label>
        <label><span className={smallLabel}>Body type</span>
          <select value={brief.bodyType} onChange={set('bodyType')} className={field}><option value="">Prefer not to say</option>{types.map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <span className="mt-1 block text-[11px] leading-4 text-neutral-500">The <Link to="/fit-guide" className="underline underline-offset-2">Fit Guide</Link> describes each one.</span>
        </label>
      </div>
      <label><span className={smallLabel}>Your usual sizes</span><input value={brief.sizes} onChange={set('sizes')} maxLength={160} placeholder="e.g. tops M, jeans 28, dresses 8, shoes 7.5" className={field} /><FieldError>{err('sizes')}</FieldError></label>
      <label><span className={smallLabel}>What you like and don’t like wearing</span><textarea value={brief.preferences} onChange={set('preferences')} rows={3} maxLength={1000} placeholder="Colours, fits, fabrics, what you feel best in, what you avoid…" className={`${field} py-2.5`} /><FieldError>{err('preferences')}</FieldError></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={smallLabel}>Budget</span><select value={brief.budget} onChange={set('budget')} className={field}>{BUDGETS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>
        <label><span className={smallLabel}>Occasion</span><select value={brief.occasion} onChange={set('occasion')} className={field}><option value="">Any</option>{occasions.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      </div>
      <label><span className={smallLabel}>What would you like help with? (required)</span><textarea value={brief.goal} onChange={set('goal')} required rows={4} maxLength={1000} placeholder="e.g. I’ve started a new job and want five work outfits that suit my shape." className={`${field} py-2.5`} /><FieldError>{err('goal')}</FieldError></label>
    </div>
  )
}

export function BriefSummary({ brief }) {
  const budget = BUDGETS.find(([key]) => key === brief.budget)?.[1]
  const rows = [
    ['Shopping for', brief.dresses && `${brief.dresses}’s clothing`],
    ['Body type', brief.bodyType],
    ['Sizes', brief.sizes],
    ['Budget', brief.budget && budget],
    ['Occasion', brief.occasion],
    ['Likes and dislikes', brief.preferences],
  ].filter(([, value]) => value)
  return (
    <div>
      <p className="whitespace-pre-line text-[15px] leading-7">“{brief.goal}”</p>
      {rows.length > 0 && (
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-[auto_1fr]">
          {rows.map(([label, value]) => <div key={label} className="contents"><dt className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500 sm:pt-0.5">{label}</dt><dd className="whitespace-pre-line leading-5">{value}</dd></div>)}
        </dl>
      )}
    </div>
  )
}
