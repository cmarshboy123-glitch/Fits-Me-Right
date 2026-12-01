import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PASSWORD_HINT } from '../services/authService'
import { AuthPage, FormMessage, PasswordField, submitClass } from '../components/AuthForm'

// Opened from the reset email: /reset-password#token=…  The token sits after the #, which browsers never send
// to a server, and is removed from the address bar as soon as the page has read it.
function readToken() {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token') || ''
  if (token) window.history.replaceState(window.history.state, '', window.location.pathname)
  return token
}

export default function ResetPassword() {
  const { resetPassword } = useAuth()
  const navigate = useNavigate()
  const [token] = useState(readToken)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (!token) {
    return (
      <AuthPage eyebrow="Your account" title="This link isn’t complete" intro="Open the link from your reset email again, or ask for a new one. Links work once and expire after an hour.">
        <p className="text-center"><Link to="/forgot-password" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Send a new reset link</Link></p>
      </AuthPage>
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError({ message: 'The two passwords don’t match.', field: 'confirm' })
      return
    }
    setBusy(true)
    try {
      await resetPassword(token, password)
      navigate('/account', { replace: true, state: { notice: 'Your password has been changed and you’re signed in. Any other devices have been signed out.' } })
    } catch (failure) {
      setError({ message: failure.message, field: failure.field })
      setBusy(false)
    }
  }

  return (
    <AuthPage eyebrow="Your account" title="Choose a new password" intro="Once it’s saved you’ll be signed in here, and signed out everywhere else.">
      <form onSubmit={submit} noValidate className="grid gap-5">
        <FormMessage>{error && !['password', 'confirm'].includes(error.field) ? error.message : null}</FormMessage>
        {error?.field === 'token' && <p className="-mt-2 text-center"><Link to="/forgot-password" className="inline-flex min-h-11 items-center text-[12px] underline underline-offset-4">Send a new reset link</Link></p>}
        <PasswordField label="New password" autoComplete="new-password" required minLength={10} value={password} onChange={(event) => setPassword(event.target.value)} error={error?.field === 'password' ? error.message : null} hint={PASSWORD_HINT} />
        <PasswordField label="Confirm new password" autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} error={error?.field === 'confirm' ? error.message : null} />
        <button type="submit" disabled={busy} className={submitClass}>{busy ? 'Saving…' : 'Save new password'}</button>
      </form>
    </AuthPage>
  )
}
