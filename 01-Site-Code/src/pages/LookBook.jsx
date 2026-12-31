import { BookOpen, ExternalLink, Plus, Share2, ShoppingBag, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLookBook } from '../context/LookBookContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { outboundRel } from '../utils/affiliate'
import { viewHandlers } from '../utils/recentlyViewed'
import { shareLook } from '../utils/share'
import { formatPrice, isDollar } from '../utils/currency'
import Purchases from '../components/lookbook/Purchases'
import Advice from '../components/lookbook/Advice'
import { Rating, field, fitOptions, occasions, smallLabel } from '../components/lookbook/shared'
import { photoProps } from '../utils/photos'

const money = (item) => formatPrice(item)
const dateOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)) : null)

function LookItem({ item, lookId }) {
  const { removeItem, updateItem, purchases, addPurchaseFromProduct } = useLookBook()
  const bought = purchases.some((purchase) => purchase.productId === item.product.id)
  const { product } = item
  const date = dateOf(product.verifiedAt)
  const patch = (changes) => updateItem(lookId, product.id, changes)
  return (
    <article className="min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F3F2EF]">
        {product.imageUrl && <img {...photoProps(product.imageUrl, '(min-width: 1440px) 336px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 46vw')} alt={`${product.brand || product.vendor} ${product.name}`} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-4 mix-blend-multiply" />}
        <button type="button" onClick={() => removeItem(lookId, product.id)} aria-label={`Remove ${product.name} from this look`} className="absolute right-1 top-1 grid h-11 w-11 place-items-center"><X size={19} strokeWidth={1.4} /></button>
      </div>
      <p className="mt-3 truncate text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-500">{product.vendor}</p>
      <h3 className="mt-1.5 text-[13px] font-medium leading-snug">{product.name}</h3>
      <p className="mt-1.5 text-[13px] font-semibold">{money(product)} {date && <span className="block text-[10px] font-normal uppercase tracking-wide text-neutral-500 sm:inline sm:pl-1">price as of {date}</span>}</p>
      {product.productUrl && (
        <a href={product.productUrl} target="_blank" rel={outboundRel(product.productUrl)} {...viewHandlers(product)} className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.14em] underline decoration-neutral-300 underline-offset-[6px] transition hover:decoration-neutral-950">View at {product.vendor} <ExternalLink size={12} /></a>
      )}

      <div className="mt-2 grid gap-3 border-t border-neutral-200 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <label><span className={smallLabel}>Size I chose</span><input value={item.size} onChange={(event) => patch({ size: event.target.value })} placeholder="e.g. M, 32, 8" maxLength={20} className={field} /></label>
          <label><span className={smallLabel}>Fit</span>
            <select value={item.fit} onChange={(event) => patch({ fit: event.target.value })} className={field}>{fitOptions.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>
          </label>
        </div>
        <div><span className={smallLabel}>How it looks on me</span><Rating value={item.rating} onChange={(rating) => patch({ rating })} label={`How ${product.name} looks on me`} /></div>
        <label><span className={smallLabel}>My notes</span><textarea value={item.note} onChange={(event) => patch({ note: event.target.value })} rows={3} maxLength={500} placeholder="Colour, length, what to wear it with…" className={`${field} py-2.5`} /></label>
        {bought
          ? <p className="flex min-h-11 items-center gap-2 text-[11px] font-semibold uppercase tracking-[.14em] text-neutral-500"><ShoppingBag size={14} /> In your purchases</p>
          : <button type="button" onClick={() => addPurchaseFromProduct({ ...product })} className="flex min-h-11 items-center gap-2 text-left text-[11px] font-semibold uppercase tracking-[.14em] underline decoration-neutral-300 underline-offset-[6px] hover:decoration-neutral-950"><ShoppingBag size={14} /> I bought this</button>}
      </div>
    </article>
  )
}

function WishlistPicker({ look, onClose }) {
  const { items: saved } = useWishlist()
  const { addItems } = useLookBook()
  const inLook = new Set(look.items.map((item) => item.product.id))
  const available = saved.filter((product) => !inLook.has(product.id))
  const [picked, setPicked] = useState([])
  const toggle = (product) => setPicked((current) => (current.some((p) => p.id === product.id) ? current.filter((p) => p.id !== product.id) : [...current, product]))

  return (
    <div className="mt-6 border border-neutral-300 bg-white p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[.2em]">Add from your wishlist</p>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-xs font-semibold uppercase tracking-[.14em] underline underline-offset-4">Close</button>
      </div>
      {available.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          {saved.length === 0 ? 'Your wishlist is empty. Tap the heart on items while you browse, then add them here.' : 'Everything on your wishlist is already in this look.'}
          {' '}<Link to="/shop" className="font-semibold underline underline-offset-4">Browse the shop</Link>
        </p>
      ) : (
        <>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {available.map((product) => {
              const on = picked.some((p) => p.id === product.id)
              return (
                <li key={product.id}>
                  <button type="button" onClick={() => toggle(product)} aria-pressed={on} className={`block w-full border text-left ${on ? 'border-neutral-950 ring-1 ring-neutral-950' : 'border-neutral-200'}`}>
                    <span className="block aspect-[3/4] bg-[#F3F2EF]">{product.imageUrl && <img {...photoProps(product.imageUrl, '(min-width: 1440px) 336px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 46vw')} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-2 mix-blend-multiply" />}</span>
                    <span className="block truncate px-2 py-2 text-[11px] font-medium">{product.name}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <button type="button" disabled={picked.length === 0} onClick={() => { addItems(look.id, picked); onClose() }} className="mt-5 min-h-12 bg-black px-6 text-xs font-semibold uppercase tracking-[.14em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40">
            {picked.length > 0 ? `Add ${picked.length} to this look` : 'Pick items to add'}
          </button>
        </>
      )}
    </div>
  )
}

function Look({ look }) {
  const { updateLook, deleteLook } = useLookBook()
  const [adding, setAdding] = useState(look.items.length === 0)

  // Pound prices are not added into a dollar total.
  const total = look.items.reduce((sum, item) => (isDollar(item.product) ? sum + item.product.price : sum), 0)
  const hasPounds = look.items.some((item) => !isDollar(item.product))
  const rated = look.items.filter((item) => item.rating > 0)
  const average = rated.length ? rated.reduce((sum, item) => sum + item.rating, 0) / rated.length : 0

  return (
    <section className="border-t border-neutral-300 py-10">
      <div className="grid gap-4 md:grid-cols-[1fr_220px]">
        <div className="grid gap-4">
          <label><span className={smallLabel}>Look name</span><input value={look.name} onChange={(event) => updateLook(look.id, { name: event.target.value })} maxLength={60} className={`${field} font-serif text-xl`} /></label>
          <label><span className={smallLabel}>About this look</span><textarea value={look.note} onChange={(event) => updateLook(look.id, { note: event.target.value })} rows={2} maxLength={500} placeholder="Where it’s for, the mood, what you want to remember…" className={`${field} py-2.5`} /></label>
        </div>
        <div className="grid content-start gap-4">
          <label><span className={smallLabel}>Occasion</span>
            <select value={look.occasion} onChange={(event) => updateLook(look.id, { occasion: event.target.value })} className={field}>
              <option value="">Choose one</option>
              {occasions.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          {look.items.length > 0 && <button type="button" onClick={() => shareLook(look)} className="flex min-h-11 items-center gap-2 text-left text-xs font-semibold uppercase tracking-[.14em] text-neutral-700 transition hover:text-black"><Share2 size={15} /> Share this look</button>}
          <button type="button" onClick={() => { if (window.confirm(`Delete the look “${look.name}”? This can’t be undone.`)) deleteLook(look.id) }} className="flex min-h-11 items-center gap-2 text-left text-xs font-semibold uppercase tracking-[.14em] text-neutral-500 transition hover:text-black"><Trash2 size={15} /> Delete this look</button>
        </div>
      </div>

      {look.items.length > 0 && (
        <p className="mt-6 text-xs font-semibold uppercase tracking-[.14em]">
          {look.items.length} {look.items.length === 1 ? 'item' : 'items'} · {hasPounds ? 'dollar items total ' : 'total '}${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          {average > 0 && <span className="text-neutral-500"> · average rating {average.toFixed(1)} of 5</span>}
        </p>
      )}
      {look.items.length > 0 && <p className="mt-1 text-[11px] leading-4 text-neutral-500">Totals add up the prices shown on each item, as of the dates shown. The stores confirm live prices.{hasPounds ? ' Prices in other currencies (pounds, naira) are not included in the total.' : ''}</p>}

      {look.items.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {look.items.map((item) => <LookItem key={item.product.id} item={item} lookId={look.id} />)}
        </div>
      )}

      {adding ? <WishlistPicker look={look} onClose={() => setAdding(false)} /> : (
        <button type="button" onClick={() => setAdding(true)} className="mt-8 flex min-h-12 items-center gap-2 border border-neutral-900 px-6 text-xs font-semibold uppercase tracking-[.14em] transition hover:bg-neutral-950 hover:text-white"><Plus size={16} /> Add items from your wishlist</button>
      )}
    </section>
  )
}

const TABS = [['looks', 'Looks'], ['purchases', 'Purchases'], ['advice', 'Styling advice']]

function Looks() {
  const { looks, createLook } = useLookBook()
  const [name, setName] = useState('')
  const [occasion, setOccasion] = useState('')

  const submit = (event) => {
    event.preventDefault()
    createLook({ name, occasion })
    setName('')
    setOccasion('')
  }

  return (
    <>
      <form onSubmit={submit} className="mx-auto grid max-w-3xl gap-3 border border-neutral-300 bg-white p-4 sm:grid-cols-[1fr_200px_auto] sm:items-end sm:p-5">
        <label><span className={smallLabel}>New look</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} placeholder="e.g. Cousin’s wedding" className={field} /></label>
        <label><span className={smallLabel}>Occasion</span>
          <select value={occasion} onChange={(event) => setOccasion(event.target.value)} className={field}>
            <option value="">Choose one</option>
            {occasions.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button type="submit" className="flex min-h-11 items-center justify-center gap-2 bg-black px-6 text-xs font-semibold uppercase tracking-[.14em] text-white transition hover:bg-neutral-800"><Plus size={16} /> Start look</button>
      </form>

      {looks.length === 0 ? (
        <div className="mx-auto mt-12 max-w-md text-center">
          <BookOpen size={36} strokeWidth={1.2} className="mx-auto text-neutral-400" />
          <h2 className="mt-4 text-2xl">No looks yet.</h2>
          <p className="mt-3 text-sm leading-6 text-neutral-600">Heart a few items while you browse, name a look above, then add them here.</p>
          <Link to="/shop" className="mt-5 inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[.14em] underline underline-offset-[6px]">Browse the shop</Link>
        </div>
      ) : (
        <div className="mt-12">{looks.map((look) => <Look key={look.id} look={look} />)}</div>
      )}
    </>
  )
}

export default function LookBook() {
  const { looks, purchases, advice } = useLookBook()
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [preselect, setPreselect] = useState(null)
  const tab = TABS.some(([key]) => key === params.get('tab')) ? params.get('tab') : 'looks'
  const counts = { looks: looks.length, purchases: purchases.length, advice: advice.length }
  const go = (key) => setParams(key === 'looks' ? {} : { tab: key }, { replace: true })

  return (
    <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium uppercase tracking-[.22em] text-neutral-500">Saved by you</p>
        <h1 className="mt-3 text-3xl sm:text-4xl">Your Look Book.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">Put saved pieces together into looks, keep a record of what you&rsquo;ve bought and how it fit, and hold on to the styling advice worth remembering.</p>
        <p className="mt-2 text-[12px] leading-5 text-neutral-500">
          {user
            ? <>Signed in as {user.email}: your Look Book is kept on your account so it follows you to other devices. <Link to="/account" className="underline underline-offset-4">Account</Link></>
            : <>It stays on this device. <Link to="/sign-in" className="underline underline-offset-4">Sign in</Link> or <Link to="/sign-up" className="underline underline-offset-4">create an account</Link> to keep it on other devices too.</>}
        </p>
      </div>

      <div role="tablist" aria-label="Look Book sections" className="mx-auto mb-10 mt-10 flex max-w-3xl justify-center gap-x-6 border-b border-neutral-200 sm:gap-x-10">
        {TABS.map(([key, label]) => (
          <button key={key} type="button" role="tab" id={`tab-${key}`} aria-selected={tab === key} aria-controls={`panel-${key}`} onClick={() => { if (key !== tab) { setPreselect(null); go(key) } }} className={`-mb-px min-h-12 border-b-2 px-1 text-[11px] uppercase tracking-[.16em] ${tab === key ? 'border-neutral-950 font-semibold' : 'border-transparent text-neutral-500 hover:text-black'}`}>
            {label}{counts[key] > 0 && <span className="ml-1.5 text-neutral-400">{counts[key]}</span>}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'looks' && <Looks />}
        {tab === 'purchases' && <Purchases onAddAdvice={(purchaseId) => { setPreselect(purchaseId); go('advice') }} />}
        {tab === 'advice' && <Advice key={preselect || 'none'} preselectPurchase={preselect} />}
      </div>
    </section>
  )
}
