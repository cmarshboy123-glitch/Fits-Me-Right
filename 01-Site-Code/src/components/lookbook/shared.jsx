import { Star } from 'lucide-react'

// Pieces shared by the Look Book's three tabs (Looks, Purchases, Styling advice).
export const field = 'min-h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none transition focus:border-neutral-900'
export const smallLabel = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500'
export const primaryButton = 'flex min-h-11 items-center justify-center gap-2 bg-black px-6 text-xs font-semibold uppercase tracking-[.14em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40'
export const textButton = 'inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-neutral-500 transition hover:text-black'

export const occasions = ['Everyday', 'Work', 'Weekend', 'Date night', 'Wedding guest', 'Black tie', 'Travel', 'Other']
export const fitOptions = [['', 'How does it fit?'], ['true', 'True to size'], ['small', 'Runs small'], ['large', 'Runs large'], ['unsure', 'Not sure yet']]
export const fitWords = Object.fromEntries(fitOptions.filter(([value]) => value))
export const ratingWords = ['Not rated', 'Not for me', 'It’s okay', 'Good', 'Great', 'Love it']

export const dateOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`)) : null)

// Links the shopper types in are only opened if they are ordinary web addresses.
export const safeLink = (url) => {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null
  } catch {
    return null
  }
}

export function Rating({ value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(value === n ? 0 : n)} aria-pressed={value >= n} aria-label={`${n} of 5: ${ratingWords[n]}`} className="grid h-11 w-9 place-items-center">
          <Star size={20} strokeWidth={1.4} fill={value >= n ? '#111' : 'none'} stroke="#111" />
        </button>
      ))}
      <span className="ml-2 text-xs text-neutral-500">{ratingWords[value]}</span>
    </div>
  )
}
