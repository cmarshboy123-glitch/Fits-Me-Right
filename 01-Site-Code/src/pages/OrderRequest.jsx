import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBag } from '../context/BagContext'
import { ORDERS_OPEN } from '../data/services'
import { api } from '../services/authService'
import { formatPrice } from '../utils/currency'
import { AuthPage, Field, FormMessage, submitClass } from '../components/AuthForm'
import { eyebrow, linkButton } from '../components/stylists/parts'
import { field, smallLabel } from '../components/lookbook/shared'

const emptyAddress = { name: '', line1: '', line2: '', city: '', state: '', zip: '', phone: '' }

// Ask us to buy the shopping bag's pieces. Nothing is charged here: it asks for a quote.
export default function OrderRequest() {
  const { user, status, authApi } = useAuth()
  const { lines, update, remove } = useBag()
  const navigate = useNavigate()
  const [open, setOpen] = useState(ORDERS_OPEN ? null : false)
  const [skipped, setSkipped] = useState([])
  const [address, setAddress] = useState(emptyAddress)
  const [note, setNote] = useState('')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { document.title = 'Ask us to buy it | Fits Me Right' }, [])
  useEffect(() => { if (ORDERS_OPEN) api('/api/orders/config').then((config) => setOpen(config.open)).catch(() => setOpen(false)) }, [])

  if (open === null) return <p className="py-32 text-center text-sm text-neutral-500" role="status">Loading…</p>
  if (!open) return <AuthPage eyebrow="Orders" title="We aren’t taking orders right now." intro="You can still buy each piece yourself on its store’s own site, from your shopping bag."><p className="text-center"><Link to="/bag" className={linkButton}>Your shopping bag</Link></p></AuthPage>
  if (!user && status !== 'checking') return <Navigate to="/sign-in" replace state={{ from: '/orders/new' }} />
  if (!user) return null

  const chosen = lines.filter((line) => !skipped.includes(line.product.id))
  const set = (key) => (event) => { const { value } = event.target; setAddress((current) => ({ ...current, [key]: value })) }
  const problem = (name) => (error?.field === name ? error.message : null)
  const shown = ['name', 'line1', 'line2', 'city', 'state', 'zip', 'phone']

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const items = chosen.map(({ product, size, qty }) => ({ name: product.name, vendor: product.vendor, brand: product.brand, color: product.color, price: Number(product.price), currency: product.currency, imageUrl: product.imageUrl, productUrl: product.productUrl, size, qty: Number(qty) || 1 }))
      const { order } = await authApi('/api/orders', { method: 'POST', body: { items, address, note, agree } })
      chosen.forEach((line) => remove(line.product.id))
      navigate(`/orders/${order.id}`, { replace: true })
    } catch (failure) {
      setError({ message: failure.message, field: failure.field })
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto min-h-[70vh] max-w-2xl px-4 py-14 lg:py-20">
      <div className="text-center">
        <p className={eyebrow}>Orders</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">Ask us to buy it for you.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">We check each piece with its store and email you a quote with the full price. You pay nothing until you accept it. Each store then sends its pieces straight to you.</p>
      </div>
      {lines.length === 0 ? <p className="mt-10 text-center text-sm">Your shopping bag is empty. <Link to="/shop" className="underline underline-offset-4">Browse the shop</Link></p> : (
        <form onSubmit={submit} className="mt-10 grid gap-8">
          <fieldset>
            <legend className={smallLabel}>Pieces</legend>
            <ul>
              {lines.map((line) => {
                const { product } = line
                const on = !skipped.includes(product.id)
                return (
                  <li key={product.id} className="border-t border-neutral-200 py-4">
                    <label className="flex min-h-11 items-start gap-3 text-[14px]">
                      <input type="checkbox" checked={on} onChange={() => setSkipped((list) => (on ? [...list, product.id] : list.filter((id) => id !== product.id)))} className="mt-0.5 h-5 w-5 shrink-0 accent-black" />
                      <span className="min-w-0"><span className="block">{product.name}</span><span className="block text-[12px] text-neutral-500">{product.vendor} · {formatPrice(product)} listed</span></span>
                    </label>
                    {on && (
                      <div className="ml-8 mt-2 flex gap-4">
                        <label className="min-w-0 flex-1"><span className={smallLabel}>Size (and color, if there’s a choice)</span><input value={line.size || ''} onChange={(event) => update(product.id, { size: event.target.value, variantId: '' })} required maxLength={60} placeholder="e.g. M, or One size" className={field} /></label>
                        <label className="w-20"><span className={smallLabel}>Qty</span><select value={Number(line.qty) || 1} onChange={(event) => update(product.id, { qty: Number(event.target.value) })} className={field}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </fieldset>

          <fieldset className="grid gap-4">
            <legend className={smallLabel}>Where the stores should send it (United States only)</legend>
            <Field label="Full name" autoComplete="name" required maxLength={80} value={address.name} onChange={set('name')} error={problem('name')} />
            <Field label="Street address" autoComplete="address-line1" required maxLength={120} value={address.line1} onChange={set('line1')} error={problem('line1')} />
            <Field label="Apartment or unit (optional)" autoComplete="address-line2" maxLength={120} value={address.line2} onChange={set('line2')} error={problem('line2')} />
            <Field label="City" autoComplete="address-level2" required maxLength={80} value={address.city} onChange={set('city')} error={problem('city')} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="State" autoComplete="address-level1" required maxLength={2} placeholder="CA" value={address.state} onChange={set('state')} error={problem('state')} />
              <Field label="ZIP code" autoComplete="postal-code" inputMode="numeric" required maxLength={10} value={address.zip} onChange={set('zip')} error={problem('zip')} />
            </div>
            <Field label="Phone (optional, some stores’ carriers ask)" type="tel" autoComplete="tel" maxLength={30} value={address.phone} onChange={set('phone')} error={problem('phone')} />
          </fieldset>

          <label><span className={smallLabel}>Anything we should know? (optional)</span><textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} maxLength={1000} placeholder="e.g. I need it by June 4, or a second-choice size" className={`${field} py-2.5`} /></label>

          <label className="flex min-h-11 items-start gap-3 text-[13px] leading-5 text-neutral-700">
            <input type="checkbox" required checked={agree} onChange={(event) => setAgree(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-black" />
            <span>I’ve read the <Link to="/terms" target="_blank" className="underline underline-offset-2">Terms</Link>, including Orders, and you may give the stores my name, address and phone number so they can deliver.</span>
          </label>
          <FormMessage>{error && !shown.includes(error.field) ? error.message : null}</FormMessage>
          <button type="submit" disabled={busy || !chosen.length} className={submitClass}>{busy ? 'Sending…' : 'Ask for a quote'}</button>
        </form>
      )}
    </section>
  )
}
