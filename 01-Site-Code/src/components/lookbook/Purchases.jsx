import { ExternalLink, Lightbulb, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLookBook } from '../../context/LookBookContext'
import { useWishlist } from '../../context/WishlistContext'
import { formatPrice } from '../../utils/currency'
import { Rating, dateOf, field, fitOptions, primaryButton, safeLink, smallLabel, textButton } from './shared'
import { photoProps } from '../../utils/photos'

// Things the shopper has already bought, anywhere. The site sells nothing, so a purchase is typed in or copied
// from a saved listing; the price is what the shopper says they paid, not a catalog price.
const currencies = [['USD', '$ USD'], ['GBP', '£ GBP'], ['EUR', '€ EUR'], ['NGN', '₦ NGN']]
const blank = { name: '', store: '', price: '', currency: 'USD', boughtOn: new Date().toISOString().slice(0, 10), size: '', url: '' }

const paid = (purchase) => (purchase.price === '' || purchase.price == null || Number.isNaN(Number(purchase.price)) ? null : formatPrice({ price: Number(purchase.price), currency: purchase.currency }))

function AddPurchase({ onDone }) {
  const { addPurchase } = useLookBook()
  const [form, setForm] = useState(blank)
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim()) return
    addPurchase({ ...form, name: form.name.trim(), store: form.store.trim(), url: form.url.trim() })
    setForm(blank)
    onDone?.()
  }
  return (
    <form onSubmit={submit} className="grid gap-3 border border-neutral-300 bg-white p-4 sm:p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[.2em]">Add something you bought</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className={smallLabel}>What it is (required)</span><input required value={form.name} onChange={set('name')} maxLength={120} placeholder="e.g. Black wool coat" className={field} /></label>
        <label><span className={smallLabel}>Store</span><input value={form.store} onChange={set('store')} maxLength={60} placeholder="Where you bought it" className={field} /></label>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label><span className={smallLabel}>Price paid</span><input value={form.price} onChange={set('price')} inputMode="decimal" type="number" min="0" step="0.01" placeholder="0.00" className={field} /></label>
        <label><span className={smallLabel}>Currency</span><select value={form.currency} onChange={set('currency')} className={field}>{currencies.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>
        <label><span className={smallLabel}>Bought on</span><input type="date" value={form.boughtOn} onChange={set('boughtOn')} className={field} /></label>
        <label><span className={smallLabel}>Size</span><input value={form.size} onChange={set('size')} maxLength={20} placeholder="e.g. M, 32, 8" className={field} /></label>
      </div>
      <label><span className={smallLabel}>Link to the item (optional)</span><input value={form.url} onChange={set('url')} type="url" maxLength={500} placeholder="https://" className={field} /></label>
      <button type="submit" className={`${primaryButton} sm:justify-self-start`}><Plus size={16} /> Add purchase</button>
    </form>
  )
}

function FromWishlist({ onDone }) {
  const { items: saved } = useWishlist()
  const { purchases, addPurchaseFromProduct } = useLookBook()
  const bought = new Set(purchases.map((purchase) => purchase.productId).filter((id) => id != null))
  const available = saved.filter((product) => !bought.has(product.id))
  if (available.length === 0) {
    return <p className="text-sm leading-6 text-neutral-600">{saved.length === 0 ? 'Your wishlist is empty.' : 'Everything on your wishlist is already in your purchases.'} You can still add a purchase by hand above.</p>
  }
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {available.map((product) => (
        <li key={product.id}>
          <button type="button" onClick={() => { addPurchaseFromProduct(product); onDone?.() }} className="block w-full border border-neutral-200 text-left transition hover:border-neutral-950">
            <span className="block aspect-[3/4] bg-[#F3F2EF]">{product.imageUrl && <img {...photoProps(product.imageUrl, '160px')} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-2 mix-blend-multiply" />}</span>
            <span className="block truncate px-2 pt-2 text-[11px] font-medium">{product.name}</span>
            <span className="block px-2 pb-2 text-[10px] uppercase tracking-[.14em] text-neutral-500">I bought this</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function PurchaseCard({ purchase, onAddAdvice }) {
  const { updatePurchase, deletePurchase, advice } = useLookBook()
  const patch = (changes) => updatePurchase(purchase.id, changes)
  const link = safeLink(purchase.url)
  const price = paid(purchase)
  const tips = advice.filter((note) => note.purchaseId === purchase.id)

  return (
    <article className="grid gap-4 border-t border-neutral-300 py-8 sm:grid-cols-[160px_1fr] lg:grid-cols-[180px_1fr_1fr]">
      <div className="aspect-[3/4] w-32 overflow-hidden bg-[#F3F2EF] sm:w-full">
        {purchase.imageUrl ? <img {...photoProps(purchase.imageUrl, '(min-width: 1440px) 336px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 46vw')} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-3 mix-blend-multiply" /> : <div className="grid h-full place-items-center text-neutral-400"><ShoppingBag size={28} strokeWidth={1.2} /></div>}
      </div>

      <div className="grid content-start gap-3">
        <label><span className={smallLabel}>Item</span><input value={purchase.name} onChange={(event) => patch({ name: event.target.value })} maxLength={120} className={`${field} font-serif text-lg`} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label><span className={smallLabel}>Store</span><input value={purchase.store} onChange={(event) => patch({ store: event.target.value })} maxLength={60} className={field} /></label>
          <label><span className={smallLabel}>Bought on</span><input type="date" value={purchase.boughtOn || ''} onChange={(event) => patch({ boughtOn: event.target.value })} className={field} /></label>
          <label><span className={smallLabel}>Price paid</span><input value={purchase.price} onChange={(event) => patch({ price: event.target.value })} type="number" min="0" step="0.01" inputMode="decimal" className={field} /></label>
          <label><span className={smallLabel}>Size</span><input value={purchase.size} onChange={(event) => patch({ size: event.target.value })} maxLength={20} className={field} /></label>
        </div>
        <p className="text-xs text-neutral-500">
          {price ? `You paid ${price}` : 'No price noted'}{purchase.boughtOn ? ` · ${dateOf(purchase.boughtOn)}` : ''}
          {link && <> · <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">View item <ExternalLink size={11} /></a></>}
        </p>
      </div>

      <div className="grid content-start gap-3 sm:col-start-2 lg:col-start-3">
        <label><span className={smallLabel}>Fit</span><select value={purchase.fit} onChange={(event) => patch({ fit: event.target.value })} className={field}>{fitOptions.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>
        <div><span className={smallLabel}>How it worked out</span><Rating value={purchase.rating || 0} onChange={(rating) => patch({ rating })} label={`How ${purchase.name || 'this purchase'} worked out`} /></div>
        <label><span className={smallLabel}>My notes</span><textarea value={purchase.note} onChange={(event) => patch({ note: event.target.value })} rows={2} maxLength={500} placeholder="Would you buy it again? Care, alterations, compliments…" className={`${field} py-2.5`} /></label>
        {tips.length > 0 && (
          <div className="bg-[#F3F2EF] p-3">
            <p className={smallLabel}>Styling advice for this piece</p>
            <ul className="grid gap-2 text-[13px] leading-5">{tips.map((note) => <li key={note.id}><span className="font-semibold">{note.title || 'Advice'}:</span> {note.text}</li>)}</ul>
          </div>
        )}
        <div className="flex flex-wrap gap-x-6">
          <button type="button" onClick={() => onAddAdvice(purchase.id)} className={textButton}><Lightbulb size={15} /> Add styling advice</button>
          <button type="button" onClick={() => { if (window.confirm(`Remove “${purchase.name || 'this purchase'}” from your purchases? This can’t be undone.`)) deletePurchase(purchase.id) }} className={textButton}><Trash2 size={15} /> Remove</button>
        </div>
      </div>
    </article>
  )
}

export default function Purchases({ onAddAdvice }) {
  const { purchases } = useLookBook()
  const [picking, setPicking] = useState(false)
  const dollars = purchases.filter((purchase) => (purchase.currency || 'USD') === 'USD' && paid(purchase))
  const spent = dollars.reduce((sum, purchase) => sum + Number(purchase.price), 0)
  const sorted = [...purchases].sort((a, b) => (b.boughtOn || '').localeCompare(a.boughtOn || ''))

  return (
    <div className="mx-auto max-w-5xl">
      <AddPurchase />
      <div className="mt-4 border border-neutral-300 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[.2em]">Bought something from your wishlist?</p>
          <button type="button" onClick={() => setPicking((open) => !open)} aria-expanded={picking} className="min-h-11 px-2 text-xs font-semibold uppercase tracking-[.14em] underline underline-offset-4">{picking ? 'Close' : 'Choose'}</button>
        </div>
        {picking && <div className="mt-4"><FromWishlist onDone={() => setPicking(false)} /></div>}
      </div>

      {sorted.length === 0 ? (
        <div className="mx-auto mt-12 max-w-md text-center">
          <ShoppingBag size={36} strokeWidth={1.2} className="mx-auto text-neutral-400" />
          <h2 className="mt-4 text-2xl">No purchases yet.</h2>
          <p className="mt-3 text-sm leading-6 text-neutral-600">Keep a record of what you&rsquo;ve bought: the size that fit, what you paid and how it worked out, so the next order is easier.</p>
          <Link to="/shop" className="mt-5 inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[.14em] underline underline-offset-[6px]">Browse the shop</Link>
        </div>
      ) : (
        <>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[.14em]">
            {purchases.length} {purchases.length === 1 ? 'purchase' : 'purchases'}
            {spent > 0 && <span className="text-neutral-500"> · {dollars.length === purchases.length ? '' : 'dollar purchases '}total ${spent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-neutral-500">Prices are what you noted you paid. Other currencies are not added into the dollar total.</p>
          <div className="mt-4">{sorted.map((purchase) => <PurchaseCard key={purchase.id} purchase={purchase} onAddAdvice={onAddAdvice} />)}</div>
        </>
      )}
    </div>
  )
}
