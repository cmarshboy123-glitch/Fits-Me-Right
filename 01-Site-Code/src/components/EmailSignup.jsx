import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EMAILS_OPEN } from '../data/services'
import { api } from '../services/authService'
import { Field, FormMessage } from './AuthForm'

// Footer sign-up for promotional emails. The box starts empty: nobody is added without asking.
export default function EmailSignup() {
  const [email, setEmail] = useState('')
  const [agree, setAgree] = useState(false)
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  if (!EMAILS_OPEN) return null
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setState(null)
    try {
      await api('/api/mailing/subscribe', { method: 'POST', body: { email, agree } })
      setState({ done: true })
    } catch (failure) {
      setState({ error: failure.message })
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="border-t border-neutral-200 px-4 py-12">
      <form onSubmit={submit} className="mx-auto grid max-w-md gap-4">
        <div className="text-center"><h2 className="font-serif text-2xl">Style ideas, by email.</h2><p className="mt-2 text-[13px] leading-5 text-neutral-600">New finds and offers now and then. Unsubscribe any time.</p></div>
        {state?.done ? <FormMessage tone="ok">Almost there: check your email and press Confirm. If you’re already on the list, you won’t get another.</FormMessage> : (
          <>
            <Field label="Email address" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} error={state?.error} />
            <label className="flex min-h-11 items-start gap-3 text-[13px] leading-5 text-neutral-700"><input type="checkbox" required checked={agree} onChange={(event) => setAgree(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-black" /><span>Yes, send me promotional emails from Fits Me Right. See our <Link to="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.</span></label>
            <button type="submit" disabled={busy} className="min-h-11 border border-neutral-950 px-6 text-[11px] font-semibold uppercase tracking-[.14em] transition hover:bg-neutral-100 disabled:opacity-60">{busy ? 'Sending…' : 'Sign up'}</button>
          </>
        )}
      </form>
    </div>
  )
}
