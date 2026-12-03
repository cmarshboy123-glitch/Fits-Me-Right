import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ExternalLink, ShoppingBag, X } from 'lucide-react'
import { storeBasketUrl, useBag } from '../context/BagContext'
import { useLookBook } from '../context/LookBookContext'
import { useWishlist } from '../context/WishlistContext'
import { formatPrice, isDollar } from '../utils/currency'
import { affiliateUrl, outboundRel } from '../utils/affiliate'

const money = (amount) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
const shortDate = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)) : null)
const qtyOf = (line) => Math.max(1, Number(line.qty) || 1)
const smallLink = 'inline-flex min-h-10 items-center gap-1.5 text-[10px] uppercase tracking-[.14em] text-neutral-700 underline decoration-neutral-300 underline-offset-[5px] transition hover:text-black hover:decoration-neutral-950'

// Dollar subtotal of some lines, plus whether any line is priced in another currency (never converted or added in).
function totals(lines) {
  const dollar = lines.filter((line) => isDollar(line.product))
  return { amount: dollar.reduce((sum, line) => sum + Number(line.product.price || 0) * qtyOf(line), 0), allDollar: dollar.length === lines.length }
}

function BagLine({ line }) {
  const { update, remove } = useBag()
  const { addPurchaseFromProduct, updatePurchase } = useLookBook()
  const { product } = line
  const [bought, setBought] = useState(false)
  const date = shortDate(product.verifiedAt)
  const photo = /^https?:\/\//.test(product.imageUrl || '') ? product.imageUrl : null

  const markBought = () => {
    const id = addPurchaseFromProduct(product)
    if (line.size) updatePurchase(id, { size: line.size })
    setBought(true)
    window.setTimeout(() => remove(product.id), 1600)
  }

  if (bought) {
    return (
      <li className="flex items-center gap-3 border-t border-neutral-200 py-5 text-[13px]" role="status">
        <Check size={16} /> Added to your Look Book purchases. <Link to="/look-book?tab=purchases" className="underline underline-offset-4">Add what you paid</Link>
      </li>
    )
  }

  return (
    <li className="grid grid-cols-[84px_minmax(0,1fr)] gap-4 border-t border-neutral-200 py-5 sm:grid-cols-[96px_minmax(0,1fr)_auto]">
      <a href={affiliateUrl(product.productUrl)} target="_blank" rel={outboundRel(product.productUrl)} tabIndex={-1} aria-hidden="true" className="block aspect-[3/4] bg-[#F3F2EF]">
        {photo && <img src={photo} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-2 mix-blend-multiply" />}
      </a>
      <div className="min-w-0">
        {product.brand && product.brand !== product.vendor && <p className="truncate text-[10px] uppercase tracking-[.16em] text-neutral-500">{product.brand}</p>}
        <h3 className="mt-0.5 text-[14px] leading-snug">{product.name}</h3>
        <p className="mt-1 text-[13px]">{formatPrice(product)}{qtyOf(line) > 1 ? ` × ${qtyOf(line)}` : ''} <span className="text-[10px] uppercase tracking-wide text-neutral-500">· {date ? `as of ${date}` : 'listed price'}</span></p>
        <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2">
          <label className="block">
            <span className="block text-[10px] uppercase tracking-[.14em] text-neutral-500">Your size</span>
            <input value={line.size} onChange={(event) => update(product.id, { size: event.target.value.slice(0, 20) })} placeholder="e.g. M or 32x30" className="mt-1 h-10 w-36 border border-neutral-300 px-2 text-[13px] focus:border-neutral-950 focus:outline-none" />
          </label>
          <label className="block">
            <span className="block text-[10px] uppercase tracking-[.14em] text-neutral-500">Qty</span>
            <select value={qtyOf(line)} onChange={(event) => update(product.id, { qty: Number(event.target.value) })} className="mt-1 h-10 border border-neutral-300 bg-white px-2 text-[13px] focus:border-neutral-950 focus:outline-none">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <label className="mt-3 flex min-h-10 cursor-pointer items-center gap-2.5 text-[13px]">
          <input type="checkbox" checked={Boolean(line.added)} onChange={(event) => update(product.id, { added: event.target.checked })} className="h-4 w-4 accent-neutral-950" />
          Added to my basket at {product.vendor}
        </label>
        <div className="flex flex-wrap gap-x-5 sm:hidden">
          <a href={affiliateUrl(product.productUrl)} target="_blank" rel={outboundRel(product.productUrl)} className={smallLink}>Open at {product.vendor} <ExternalLink size={11} /></a>
          <button type="button" onClick={markBought} className={smallLink}>I bought it</button>
          <button type="button" onClick={() => remove(product.id)} className={smallLink}>Remove</button>
        </div>
      </div>
      <div className="hidden flex-col items-end gap-1 sm:flex">
        <a href={affiliateUrl(product.productUrl)} target="_blank" rel={outboundRel(product.productUrl)} className={smallLink}>Open at {product.vendor} <ExternalLink size={11} /></a>
        <button type="button" onClick={markBought} className={smallLink}>I bought it</button>
        <button type="button" onClick={() => remove(product.id)} aria-label={`Remove ${product.name} from your bag`} className={smallLink}><X size={12} /> Remove</button>
      </div>
    </li>
  )
}

function StoreGroup({ store, lines }) {
  const { amount, allDollar } = totals(lines)
  const basket = storeBasketUrl(lines[0].product.productUrl)
  const added = lines.filter((line) => line.added).length
  const pieces = lines.reduce((sum, line) => sum + qtyOf(line), 0)

  return (
    <section aria-labelledby={`bag-${store}`} className="border border-neutral-200 px-4 pb-2 pt-5 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-4">
        <h2 id={`bag-${store}`} className="font-serif text-2xl">{store}</h2>
        <p className="text-[13px] text-neutral-600">{pieces} {pieces === 1 ? 'piece' : 'pieces'}{amount > 0 ? ` · ${allDollar ? '' : 'dollar items '}${money(amount)}` : ''}</p>
      </div>
      <ol className="mb-4 space-y-1 text-[13px] leading-5 text-neutral-700">
        <li><span className="font-medium text-neutral-950">1.</span> Open each piece and add it to your basket at {store} in your size{lines.length > 1 ? ` (${added} of ${lines.length} done)` : ''}.</li>
        <li><span className="font-medium text-neutral-950">2.</span> {basket ? <>Open <a href={basket} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">your basket at {store}</a> and check out there.</> : <>Check out on {store}&rsquo;s site.</>} Their checkout shows the final price, delivery and tax.</li>
      </ol>
      <ul>
        {lines.map((line) => <BagLine key={line.product.id} line={line} />)}
      </ul>
      {basket && (
        <div className="border-t border-neutral-200 py-4 text-right">
          <a href={basket} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 bg-neutral-950 px-5 text-[11px] font-medium uppercase tracking-[.16em] text-white transition hover:bg-neutral-800">Check out at {store} <ExternalLink size={12} /></a>
        </div>
      )}
    </section>
  )
}

export default function Bag() {
  const { lines, count, clear } = useBag()
  const { items: wishlistItems } = useWishlist()

  // One group per store, in the order the first piece from each store was added.
  const groups = useMemo(() => {
    const byStore = new Map()
    for (const line of lines) {
      const store = line.product.vendor || 'Other stores'
      if (!byStore.has(store)) byStore.set(store, [])
      byStore.get(store).push(line)
    }
    return [...byStore.entries()]
  }, [lines])
  const { amount, allDollar } = totals(lines)
  const otherCurrency = !allDollar

  return (
    <section className="mx-auto min-h-[70vh] max-w-[960px] px-4 py-12 lg:px-8 lg:py-16">
      <h1 className="text-center font-serif text-3xl italic sm:text-4xl">Your bag</h1>
      <p className="mx-auto mt-4 max-w-xl text-center text-[14px] leading-6 text-neutral-600">
        Fits Me Right doesn&rsquo;t take payment. Your bag sorts your picks by store, so you can check out at each one, often in a few taps with Shop Pay, Apple Pay or PayPal where the store offers them.
      </p>

      {lines.length > 0 ? (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-y border-neutral-200 py-4">
            <p className="text-[13px]">
              <span className="font-semibold uppercase tracking-[.12em]">{count} {count === 1 ? 'piece' : 'pieces'}</span>
              <span className="text-neutral-600"> · {groups.length} {groups.length === 1 ? 'store' : 'stores'}{amount > 0 ? ` · ${otherCurrency ? 'dollar items ' : ''}${money(amount)} at listed prices` : ''}</span>
            </p>
            <button type="button" onClick={() => { if (window.confirm(`Empty your bag (${count} ${count === 1 ? 'piece' : 'pieces'})?`)) clear() }} className="min-h-10 text-[11px] uppercase tracking-[.14em] text-neutral-500 underline underline-offset-4 hover:text-black">Empty bag</button>
          </div>
          {otherCurrency && <p className="mt-3 text-[12px] text-neutral-500">Pieces priced in other currencies are shown in that currency and left out of dollar totals.</p>}
          <div className="mt-8 space-y-8">
            {groups.map(([store, storeLines]) => <StoreGroup key={store} store={store} lines={storeLines} />)}
          </div>
          <p className="mt-8 text-center text-[12px] leading-5 text-neutral-500">Prices are what each store listed on the date shown. Sizes, stock and the final price are confirmed by the store. Your bag is kept in this browser only.</p>
        </>
      ) : (
        <div className="mt-10 grid place-items-center bg-[#F3F2EF] px-6 py-20 text-center">
          <div>
            <ShoppingBag size={36} strokeWidth={1.2} className="mx-auto text-neutral-400" />
            <h2 className="mt-5 font-serif text-2xl">Your bag is empty.</h2>
            <p className="mx-auto mt-3 max-w-md text-[14px] text-neutral-600">Tap &ldquo;Add to bag&rdquo; under any piece and it lands here, sorted by store.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-x-8">
              <Link to="/shop" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">Browse the shop</Link>
              {wishlistItems.length > 0 && <Link to="/wishlist" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-[.16em] underline underline-offset-[6px]">From your wishlist ({wishlistItems.length})</Link>}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
