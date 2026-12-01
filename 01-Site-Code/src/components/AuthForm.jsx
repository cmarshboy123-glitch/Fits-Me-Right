import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

// Shared pieces for the sign-in, sign-up, reset and account pages, in the site's plain boutique style.
export const inputClass = 'min-h-12 w-full border border-neutral-300 bg-white px-3 text-[15px] outline-none transition focus:border-neutral-900 aria-[invalid=true]:border-red-700'
export const submitClass = 'flex min-h-12 w-full items-center justify-center bg-black px-6 text-xs font-semibold uppercase tracking-[.16em] text-white transition hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-60'
export const labelClass = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-600'

export function AuthPage({ eyebrow, title, intro, children }) {
  return (
    <section className="mx-auto min-h-[70vh] max-w-md px-4 py-14 lg:py-20">
      <p className="text-center text-[11px] font-medium uppercase tracking-[.22em] text-neutral-500">{eyebrow}</p>
      <h1 className="mt-3 text-center font-serif text-3xl sm:text-4xl">{title}</h1>
      {intro && <p className="mt-4 text-center text-sm leading-6 text-neutral-600">{intro}</p>}
      <div className="mt-10">{children}</div>
    </section>
  )
}

export function Field({ label, error, hint, ...input }) {
  const id = useId()
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} className={inputClass} {...input} />
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[12px] leading-5 text-neutral-500">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-[12px] leading-5 text-red-700">{error}</p>}
    </div>
  )
}

export function PasswordField({ label = 'Password', error, hint, ...input }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <input id={id} type={visible ? 'text' : 'password'} aria-invalid={Boolean(error)} aria-describedby={describedBy} className={`${inputClass} pr-12`} maxLength={200} {...input} />
        <button type="button" onClick={() => setVisible((on) => !on)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-neutral-500 hover:text-black">
          {visible ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
        </button>
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[12px] leading-5 text-neutral-500">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-[12px] leading-5 text-red-700">{error}</p>}
    </div>
  )
}

export function FormMessage({ tone = 'error', children }) {
  if (!children) return null
  return <p role={tone === 'error' ? 'alert' : 'status'} className={`border px-4 py-3 text-[13px] leading-5 ${tone === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-neutral-300 bg-neutral-50 text-neutral-800'}`}>{children}</p>
}
