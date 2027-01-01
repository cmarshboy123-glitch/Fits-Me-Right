import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PASSWORD_HINT } from '../services/authService'
import { AuthPage, Field, FormMessage, PasswordField, submitClass } from '../components/AuthForm'

// One page for both signing in (/sign-in) and creating an account (/sign-up).
export default function SignIn({ mode = 'sign-in' }) {
  const creating = mode === 'sign-up'
  const { user, status, signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const next = typeof location.state?.from === 'string' && location.state.from.startsWith('/') ? location.state.from : '/account'

  useEffect(() => { setError(null); setPassword(''); setConfirm('') }, [mode])

  if (user && status === 'signed-in' && !busy) return <Navigate to={next} replace />

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    if (creating && password !== confirm) {
      setError({ message: 'The two passwords don’t match.', field: 'confirm' })
      return
    }
    setBusy(true)
    try {
      await (creating ? signUp(email, password) : signIn(email, password))
      navigate(next, { replace: true })
    } catch (failure) {
      setError({ message: failure.message, field: failure.field })
      setBusy(false)
    }
  }

  const fieldError = (name) => (error?.field === name ? error.message : null)
  const general = error && !['email', 'password', 'confirm'].includes(error.field) ? error.message : null

  return (
    <AuthPage
      eyebrow="Your account"
      title={creating ? 'Create an account' : 'Sign in'}
      intro={creating
        ? 'An account keeps your Look Book (your looks, purchases and styling advice) and your wishlist safe and on every device you sign in on.'
        : 'Welcome back. Sign in to see your Look Book and wishlist on this device.'}
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        <FormMessage>{general}</FormMessage>
        <Field label="Email address" type="email" autoComplete="email" inputMode="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} error={fieldError('email')} />
        <PasswordField label="Password" autoComplete={creating ? 'new-password' : 'current-password'} required minLength={creating ? 10 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} error={fieldError('password')} hint={creating ? PASSWORD_HINT : null} />
        {creating && <PasswordField label="Confirm password" autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} error={fieldError('confirm')} />}
        {!creating && (
          <p className="-mt-2 text-right"><Link to="/forgot-password" state={{ email }} className="inline-flex min-h-11 items-center text-[12px] underline underline-offset-4">Forgotten your password?</Link></p>
        )}
        <button type="submit" disabled={busy} className={submitClass}>{busy ? 'One moment…' : creating ? 'Create account' : 'Sign in'}</button>
      </form>

      <div className="mt-10 border-t border-neutral-200 pt-8 text-center">
        <p className="text-sm text-neutral-600">{creating ? 'Already have an account?' : 'New to Fits Me Right?'}</p>
        <Link to={creating ? '/sign-in' : '/sign-up'} state={{ email, from: location.state?.from }} className="mt-2 inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">{creating ? 'Sign in' : 'Create an account'}</Link>
        <p className="mx-auto mt-6 max-w-sm text-[12px] leading-5 text-neutral-500">
          {creating ? 'We keep your email address, a scrambled form of your password and your Look Book. Nothing else, and having an account never signs you up for marketing emails. ' : ''}
          <Link to="/privacy" className="underline underline-offset-4">Privacy</Link> · <Link to="/terms" className="underline underline-offset-4">Terms</Link>
        </p>
      </div>
    </AuthPage>
  )
}
