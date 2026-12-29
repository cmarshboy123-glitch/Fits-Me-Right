import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLookBook } from '../context/LookBookContext'
import { useWishlist } from '../context/WishlistContext'
import { PASSWORD_HINT } from '../services/authService'
import { EMAILS_OPEN, ORDERS_OPEN } from '../data/services'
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

// Stylist links: the shopper's own stylists, the stylist dashboard if they have a profile, and the owner's review page.
function StylistSection() {
  const { user, authApi } = useAuth()
  const [profile, setProfile] = useState(undefined)
  const [error, setError] = useState(null)
  useEffect(() => {
    authApi('/api/stylist/me').then(({ profile: found }) => setProfile(found)).catch(() => setProfile(null))
  }, [authApi])
  const link = 'inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]'
  const remove = async () => {
    if (!window.confirm('Delete your stylist profile? It disappears from the stylists page, every consultation ends, and the notes you wrote are deleted (shoppers keep any they saved to their own notes). Your account stays.')) return
    try {
      await authApi('/api/stylist/me', { method: 'DELETE' })
      setProfile(null)
    } catch (failure) {
      setError(failure.message)
    }
  }
  return (
    <div className="mt-8 border-t border-neutral-300 pt-8">
      <h2 className={labelClass}>Stylists</h2>
      <FormMessage>{error}</FormMessage>
      <div className="mt-3 flex flex-wrap gap-x-6">
        <Link to="/look-book?tab=advice" className={link}>Your stylists</Link>
        <Link to="/stylists" className={link}>Find a stylist</Link>
        {profile ? <Link to="/stylist" className={link}>Your stylist dashboard</Link> : profile === null && <Link to="/stylist" className={link}>Apply as a stylist</Link>}
        {user?.owner && <Link to="/owner/stylists" className={link}>Review stylist applications</Link>}
      </div>
      {profile && <button type="button" onClick={remove} className="mt-2 inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] text-neutral-500 underline underline-offset-[6px] hover:text-black">Delete my stylist profile</button>}
    </div>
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
      <p className="text-[13px] leading-5 text-neutral-700">This permanently deletes your account, the copy of your Look Book and wishlist we keep for you, your consultations with stylists (and their notes to you), and your stylist profile if you have one.{ORDERS_OPEN && ' It cancels any request you haven’t paid for. We keep records of orders you paid for, with your email and delivery address, for tax and refunds.'}{EMAILS_OPEN && ' It also takes your email off our mailing list.'} It can&rsquo;t be undone. The Look Book and wishlist on this device stay here until you clear them.</p>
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

      {ORDERS_OPEN && (
        <div className="mt-8 border-t border-neutral-300 pt-8">
          <h2 className={labelClass}>Orders</h2>
          <Link to="/orders" className="mt-1 inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Your orders</Link>
        </div>
      )}
      {(user.owner || user.ownerUnproven) && (
        <div className="mt-8 border-t border-neutral-300 pt-8">
          <h2 className={labelClass}>Running the site</h2>
          <div className="mt-1 flex flex-wrap gap-x-6">
            {[['Orders', '/owner/orders'], ['Emails', '/owner/emails']].map(([label, to]) => <Link key={to} to={to} className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">{label}</Link>)}
          </div>
        </div>
      )}

      <StylistSection />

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
