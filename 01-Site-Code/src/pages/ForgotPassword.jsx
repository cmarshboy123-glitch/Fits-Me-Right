import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AuthPage, Field, FormMessage, submitClass } from '../components/AuthForm'

// Locked out: ask for a reset link by email. The answer is the same whether or not the address has an account.
export default function ForgotPassword() {
  const { requestReset } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await requestReset(email)
      setSent(true)
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <AuthPage eyebrow="Your account" title="Check your email" intro={`If ${email.trim()} has an account with us, we’ve sent it a link to choose a new password. The link works once and expires in an hour.`}>
        <div className="grid gap-4 text-center text-sm leading-6 text-neutral-600">
          <p>Nothing there after a few minutes? Check your spam or junk folder, or make sure you used the address you signed up with.</p>
          <button type="button" onClick={() => setSent(false)} className="mx-auto inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Try another address</button>
          <Link to="/sign-in" className="mx-auto inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Back to sign in</Link>
        </div>
      </AuthPage>
    )
  }

  return (
    <AuthPage eyebrow="Your account" title="Reset your password" intro="Enter the email address you signed up with and we’ll send you a link to choose a new password.">
      <form onSubmit={submit} noValidate className="grid gap-5">
        <FormMessage>{error && error.field !== 'email' ? error.message : null}</FormMessage>
        <Field label="Email address" type="email" autoComplete="email" inputMode="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} error={error?.field === 'email' ? error.message : null} />
        <button type="submit" disabled={busy} className={submitClass}>{busy ? 'Sending…' : 'Send reset link'}</button>
      </form>
      <p className="mt-8 text-center"><Link to="/sign-in" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Back to sign in</Link></p>
    </AuthPage>
  )
}
