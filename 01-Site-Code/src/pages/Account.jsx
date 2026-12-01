import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLookBook } from '../context/LookBookContext'
import { useWishlist } from '../context/WishlistContext'
import { PASSWORD_HINT } from '../services/authService'
import { AuthPage, FormMessage, PasswordField, labelClass, submitClass } from '../components/AuthForm'

const syncWords = {
  loading: 'Fetching your Look Book and wishlist from your account…',
  saving: 'Saving your latest changes…',
  saved: 'Your Look Book and wishlist are saved to your account.',
  error: 'We couldn’t reach your account just now, so recent changes are only on this device. They’ll be saved the next time you visit while connected.',
  idle: 'Your Look Book and wishlist will be saved to your account.',
}

const joined = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(iso)) : null)

function ChangePassword() {
  const { changePassword } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      await changePassword(current, next)
      setCurrent('')
      setNext('')
      setMessage({ tone: 'ok', text: 'Password changed. Any other devices have been signed out.' })
    } catch (failure) {
      setMessage({ tone: 'error', text: failure.message, field: failure.field })
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <FormMessage tone={message?.tone === 'ok' ? 'ok' : 'error'}>{message && !['currentPassword', 'newPassword'].includes(message.field) ? message.text : null}</FormMessage>
      <PasswordField label="Current password" autoComplete="current-password" required value={current} onChange={(event) => setCurrent(event.target.value)} error={message?.field === 'currentPassword' ? message.text : null} />
      <PasswordField label="New password" autoComplete="new-password" required minLength={10} value={next} onChange={(event) => setNext(event.target.value)} error={message?.field === 'newPassword' ? message.text : null} hint={PASSWORD_HINT} />
      <button type="submit" disabled={busy} className={submitClass}>{busy ? 'Saving…' : 'Change password'}</button>
    </form>
  )
}

function DeleteAccount() {
  const { deleteAccount } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] text-red-800 underline underline-offset-[6px]">Delete my account</button>
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await deleteAccount(password)
      navigate('/', { replace: true })
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-4 border border-red-200 bg-red-50/40 p-4">
      <p className="text-[13px] leading-5 text-neutral-700">This permanently deletes your account and the copy of your Look Book and wishlist we keep for you. It can&rsquo;t be undone. The Look Book and wishlist on this device stay here until you clear them.</p>
      <PasswordField label="Enter your password to confirm" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} error={error} />
      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={busy} className="min-h-12 bg-red-800 px-6 text-xs font-semibold uppercase tracking-[.16em] text-white disabled:opacity-60">{busy ? 'Deleting…' : 'Delete account for good'}</button>
        <button type="button" onClick={() => { setOpen(false); setPassword(''); setError(null) }} className="min-h-11 text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Keep my account</button>
      </div>
    </form>
  )
}

export default function Account() {
  const { user, status, sync, signOut } = useAuth()
  const { looks, purchases, advice } = useLookBook()
  const { count: wishlistCount } = useWishlist()
  const location = useLocation()
  const navigate = useNavigate()
  const [keep, setKeep] = useState(false)
  const [leaving, setLeaving] = useState(false)

  if (!user && !leaving) return <Navigate to="/sign-in" replace state={{ from: '/account' }} />
  if (!user) return null

  const leave = async () => {
    setLeaving(true)
    await signOut({ keepOnDevice: keep })
    navigate('/', { replace: true })
  }

  return (
    <AuthPage eyebrow="Your account" title="Hello." intro={`Signed in as ${user.email}${joined(user.createdAt) ? `, a member since ${joined(user.createdAt)}` : ''}.`}>
      <FormMessage tone="ok">{location.state?.notice}</FormMessage>

      <div className="mt-6 border-t border-neutral-300 pt-8">
        <h2 className={labelClass}>Your Look Book and wishlist</h2>
        <p className="mt-3 text-[15px]">{looks.length} {looks.length === 1 ? 'look' : 'looks'} · {purchases.length} {purchases.length === 1 ? 'purchase' : 'purchases'} · {advice.length} styling {advice.length === 1 ? 'note' : 'notes'} · {wishlistCount} saved {wishlistCount === 1 ? 'item' : 'items'}</p>
        <p className="mt-2 text-[13px] leading-5 text-neutral-600" role="status">{status === 'checking' ? 'Checking your sign-in…' : syncWords[sync]}</p>
        <div className="mt-3 flex flex-wrap gap-x-6">
          <Link to="/look-book" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Open Look Book</Link>
          <Link to="/look-book?tab=purchases" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Purchases</Link>
          <Link to="/look-book?tab=advice" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Styling advice</Link>
          <Link to="/wishlist" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Wishlist</Link>
        </div>
      </div>

      <div className="mt-8 border-t border-neutral-300 pt-8">
        <h2 className={`${labelClass} mb-5`}>Change password</h2>
        <ChangePassword />
      </div>

      <div className="mt-10 border-t border-neutral-300 pt-8">
        <h2 className={labelClass}>Sign out</h2>
        <label className="mt-4 flex min-h-11 items-start gap-3 text-[13px] leading-5 text-neutral-700">
          <input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} className="mt-0.5 h-5 w-5 accent-black" />
          <span>Keep a copy of my Look Book and wishlist on this device after signing out. Leave this off on a shared or public computer.</span>
        </label>
        <button type="button" onClick={leave} disabled={leaving} className={`${submitClass} mt-4`}>{leaving ? 'Signing out…' : 'Sign out'}</button>
      </div>

      <div className="mt-10 border-t border-neutral-300 pt-8">
        <h2 className={`${labelClass} mb-3`}>Delete account</h2>
        <DeleteAccount />
      </div>
    </AuthPage>
  )
}
