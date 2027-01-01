import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { photoProps } from '../utils/photos'
import { Check, ExternalLink, ShoppingBag, X } from 'lucide-react'
import { storeBasketUrl, useBag } from '../context/BagContext'
import { useLookBook } from '../context/LookBookContext'
import { useWishlist } from '../context/WishlistContext'
import { ORDERS_OPEN } from '../data/services'
import { formatPrice, isDollar } from '../utils/currency'
import { outboundRel } from '../utils/affiliate'
import { checkedAt, useLivePrices } from '../utils/livePrice'
import { viewHandlers } from '../utils/recentlyViewed'
import { fetchStoreOptions, optionLabel, prefilledCheckoutUrl } from '../utils/storeVariants'

const money = (amount) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
const shortDate = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)) : null)
const qtyOf = (line) => Math.max(1, Number(line.qty) || 1)
const smallLink = 'inline-flex min-h-10 items-center gap-1.5 text-[10px] uppercase tracking-[.14em] text-neutral-700 underline decoration-neutral-300 underline-offset-[5px] transition hover:text-black hover:decoration-neutral-950'

// The store's live price where it gave one: the chosen size's own price, or the lowest in stock until one is chosen.
const priceNow = (line, live) => live?.byOption[line.variantId] ?? live?.price ?? Number(line.product.price || 0)

// Dollar subtotal of some lines, plus whether any line is priced in another currency (never converted or added in).
function totals(lines, liveFor) {
  const dollar = lines.filter((line) => isDollar(line.product))
  return { amount: dollar.reduce((sum, line) => sum + priceNow(line, liveFor(line.product)) * qtyOf(line), 0), allDollar: dollar.length === lines.length }
}

function BagLine({ line, options, live }) {
  const { update, remove } = useBag()
  const { addPurchaseFromProduct, updatePurchase } = useLookBook()
  const { product } = line
  const [bought, setBought] = useState(false)
  const date = shortDate(product.verifiedAt)
  const price = priceNow(line, live)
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
      <a href={product.productUrl} target="_blank" rel={outboundRel(product.productUrl)} {...viewHandlers(product)} tabIndex={-1} aria-hidden="true" className="block aspect-[3/4] bg-[#F3F2EF]">
        {photo && <img {...photoProps(photo, '96px')} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-2 mix-blend-multiply" />}
      </a>
      <div className="min-w-0">
        {product.brand && product.brand !== product.vendor && <p className="truncate text-[10px] uppercase tracking-[.16em] text-neutral-500">{product.brand}</p>}
        <h3 className="mt-0.5 text-[14px] leading-snug">{product.name}</h3>
        <p className="mt-1 text-[13px]">{formatPrice({ ...product, price })}{qtyOf(line) > 1 ? ` × ${qtyOf(line)}` : ''} <span className="text-[10px] uppercase tracking-wide text-neutral-500">· {live ? checkedAt(live) : date ? `as of ${date}` : 'listed price'}</span></p>
        {live && live.price !== Number(product.price) && <p className="mt-0.5 text-[11px] text-neutral-600">Was {formatPrice(product)}{date ? ` on ${date}` : ''}</p>}
        <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2">
          {options?.variants.length > 1 ? (
            <label className="block min-w-0 max-w-full">
              <span className="block text-[10px] uppercase tracking-[.14em] text-neutral-500">Your size <span className="normal-case tracking-normal">(live from {product.vendor})</span></span>
              <select value={line.variantId || ''} onChange={(event) => { const chosen = options.variants.find((variant) => variant.id === event.target.value); update(product.id, { variantId: chosen?.id || '', size: chosen ? optionLabel(chosen.title) : '' }) }} className="mt-1 h-10 max-w-[min(16rem,100%)] border border-neutral-300 bg-white px-2 text-[13px] focus:border-neutral-950 focus:outline-none">
                <option value="">Choose your size</option>
                {options.variants.map((variant) => <option key={variant.id} value={variant.id} disabled={!variant.available && variant.id !== line.variantId}>{optionLabel(variant.title)}{variant.available ? '' : ' (sold out)'}</option>)}
              </select>
            </label>
          ) : options?.variants.length === 1 ? (
            <p className="text-[13px] text-neutral-700"><span className="block text-[10px] uppercase tracking-[.14em] text-neutral-500">Size</span>{optionLabel(options.variants[0].title)}</p>
          ) : (
            <label className="block">
              <span className="block text-[10px] uppercase tracking-[.14em] text-neutral-500">Your size</span>
              <input value={line.size} onChange={(event) => update(product.id, { size: event.target.value.slice(0, 20) })} placeholder={options === undefined ? 'Checking sizes…' : 'e.g. M or 32x30'} className="mt-1 h-10 w-36 border border-neutral-300 px-2 text-[13px] focus:border-neutral-950 focus:outline-none" />
            </label>
          )}
          <label className="block">
            <span className="block text-[10px] uppercase tracking-[.14em] text-neutral-500">Qty</span>
            <select value={qtyOf(line)} onChange={(event) => update(product.id, { qty: Number(event.target.value) })} className="mt-1 h-10 border border-neutral-300 bg-white px-2 text-[13px] focus:border-neutral-950 focus:outline-none">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>
        {options && !options.available && <p className="mt-2 text-[12px] font-medium text-red-800" role="status">Sold out at {product.vendor} right now.</p>}
        {options?.available && line.variantId && options.variants.find((variant) => variant.id === line.variantId)?.available === false && <p className="mt-2 text-[12px] font-medium text-red-800" role="status">Your size has sold out. Choose another or check the store.</p>}
        <label className="mt-3 flex min-h-10 cursor-pointer items-center gap-2.5 text-[13px]">
          <input type="checkbox" checked={Boolean(line.added)} onChange={(event) => update(product.id, { added: event.target.checked })} className="h-4 w-4 accent-neutral-950" />
          Added to my basket at {product.vendor}
        </label>
        <div className="flex flex-wrap gap-x-5 sm:hidden">
          <a href={product.productUrl} target="_blank" rel={outboundRel(product.productUrl)} {...viewHandlers(product)} className={smallLink}>Open at {product.vendor} <ExternalLink size={11} /></a>
          <button type="button" onClick={markBought} className={smallLink}>I bought it</button>
          <button type="button" onClick={() => remove(product.id)} className={smallLink}>Remove</button>
        </div>
      </div>
      <div className="hidden flex-col items-end gap-1 sm:flex">
        <a href={product.productUrl} target="_blank" rel={outboundRel(product.productUrl)} {...viewHandlers(product)} className={smallLink}>Open at {product.vendor} <ExternalLink size={11} /></a>
        <button type="button" onClick={markBought} className={smallLink}>I bought it</button>
        <button type="button" onClick={() => remove(product.id)} aria-label={`Remove ${product.name} from your shopping bag`} className={smallLink}><X size={12} /> Remove</button>
      </div>
    </li>
  )
}

function StoreGroup({ store, lines, liveFor }) {
  const { update } = useBag()
  const { amount, allDollar } = totals(lines, liveFor)
  const basket = storeBasketUrl(lines[0].product.productUrl)
  // Live sizes from the store itself (Shopify-style stores only), keyed by piece. undefined = still asking,
  // null = the store didn't answer (the type-your-size box stays).
  const [options, setOptions] = useState({})
  const ids = lines.map((line) => line.product.id).join(',')
  useEffect(() => {
    if (!basket) return undefined
    let live = true
    lines.forEach((line) => {
      fetchStoreOptions(line.product.productUrl).then((result) => {
        if (!live) return
        setOptions((current) => ({ ...current, [line.product.id]: result }))
        // A one-option piece (one size) needs no choice.
        if (result?.variants.length === 1 && line.variantId !== result.variants[0].id) update(line.product.id, { variantId: result.variants[0].id, size: optionLabel(result.variants[0].title) })
      })
    })
    return () => { live = false }
  }, [basket, ids]) // eslint-disable-line react-hooks/exhaustive-deps
  const liveSizes = basket && lines.some((line) => options[line.product.id])
  const checkout = basket ? prefilledCheckoutUrl(lines[0].product.productUrl, lines) : null
  const needSize = lines.filter((line) => options[line.product.id] && !line.variantId).length
  const added = lines.filter((line) => line.added).length
  const pieces = lines.reduce((sum, line) => sum + qtyOf(line), 0)

  return (
    <section aria-labelledby={`bag-${store}`} className="border border-neutral-200 px-4 pb-2 pt-5 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-4">
        <h2 id={`bag-${store}`} className="font-serif text-2xl">{store}</h2>
        <p className="text-[13px] text-neutral-600">{pieces} {pieces === 1 ? 'piece' : 'pieces'}{amount > 0 ? ` · ${allDollar ? '' : 'dollar items '}${money(amount)}` : ''}</p>
      </div>
      <ol className="mb-4 space-y-1 text-[13px] leading-5 text-neutral-700">
        {checkout ? (
          <li><span className="font-medium text-neutral-950">1.</span> Sizes chosen. &ldquo;Check out at {store}&rdquo; opens {store}&rsquo;s own checkout with {lines.length === 1 ? 'this piece' : `these ${lines.length} pieces`} and sizes already in. It replaces what&rsquo;s in a basket you started there.</li>
        ) : liveSizes ? (
          <li><span className="font-medium text-neutral-950">1.</span> Choose your size for each piece{needSize ? ` (${needSize} still to choose)` : ''}. Then the button below opens {store}&rsquo;s checkout with them filled in.</li>
        ) : (
          <li><span className="font-medium text-neutral-950">1.</span> Open each piece and add it to your basket at {store} in your size{lines.length > 1 ? ` (${added} of ${lines.length} done)` : ''}.</li>
        )}
        <li><span className="font-medium text-neutral-950">2.</span> {checkout ? <>Pay on {store}&rsquo;s site.</> : basket ? <>Open <a href={basket} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">your basket at {store}</a> and check out there.</> : <>Check out on {store}&rsquo;s site.</>} Their checkout shows the final price, delivery and tax.</li>
      </ol>
      <ul>
        {lines.map((line) => <BagLine key={line.product.id} line={line} options={basket ? options[line.product.id] : null} live={liveFor(line.product)} />)}
      </ul>
      {basket && (
        <div className="border-t border-neutral-200 py-4 text-right">
          <a href={checkout || basket} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 bg-neutral-950 px-5 text-[11px] font-medium uppercase tracking-[.16em] text-white transition hover:bg-neutral-800">{checkout ? `Check out at ${store}` : `Open your ${store} basket`} <ExternalLink size={12} /></a>
          {!checkout && liveSizes && <p className="mt-2 text-[11px] text-neutral-500">Choose every size above to have them filled in for you.</p>}
        </div>
      )}
    </section>
  )
}

export default function Bag() {
  const { lines, count, clear } = useBag()
  const { items: wishlistItems } = useWishlist()
  const liveFor = useLivePrices(lines.map((line) => line.product))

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
  const { amount, allDollar } = totals(lines, liveFor)
  const otherCurrency = !allDollar

  return (
    <section className="mx-auto min-h-[70vh] max-w-[960px] px-4 py-12 lg:px-8 lg:py-16">
      <h1 className="text-center font-serif text-3xl italic sm:text-4xl">Your shopping bag</h1>
      <p className="mx-auto mt-4 max-w-xl text-center text-[14px] leading-6 text-neutral-600">
        {ORDERS_OPEN ? 'Buy from each store yourself, or ask us to buy it all for you.' : 'Fits Me Right doesn’t take payment.'} Your shopping bag sorts your picks by store, so you can check out at each one, often in a few taps with Shop Pay, Apple Pay or PayPal where the store offers them.
      </p>

      {lines.length > 0 ? (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-y border-neutral-200 py-4">
            <p className="text-[13px]">
              <span className="font-semibold uppercase tracking-[.12em]">{count} {count === 1 ? 'piece' : 'pieces'}</span>
              <span className="text-neutral-600"> · {groups.length} {groups.length === 1 ? 'store' : 'stores'}{amount > 0 ? ` · ${otherCurrency ? 'dollar items ' : ''}${money(amount)} at listed prices` : ''}</span>
            </p>
            <button type="button" onClick={() => { if (window.confirm(`Empty your shopping bag (${count} ${count === 1 ? 'piece' : 'pieces'})?`)) clear() }} className="min-h-10 text-[11px] uppercase tracking-[.14em] text-neutral-500 underline underline-offset-4 hover:text-black">Empty shopping bag</button>
          </div>
          {otherCurrency && <p className="mt-3 text-[12px] text-neutral-500">Pieces priced in other currencies are shown in that currency and left out of dollar totals.</p>}
          {ORDERS_OPEN && (
            <div className="mt-8 border border-neutral-950 p-5 text-center sm:p-6">
              <h2 className="font-serif text-2xl">Rather we did it?</h2>
              <p className="mx-auto mt-2 max-w-lg text-[13px] leading-5 text-neutral-600">Ask for a quote. We check every piece, tell you the full price including our fee, and buy them once you’ve paid. Each store sends its pieces straight to you.</p>
              <Link to="/orders/new" className="mt-4 inline-flex min-h-11 items-center bg-neutral-950 px-6 text-[11px] font-medium uppercase tracking-[.16em] text-white transition hover:bg-neutral-800">Ask us to buy it for you</Link>
            </div>
          )}
          <div className="mt-8 space-y-8">
            {groups.map(([store, storeLines]) => <StoreGroup key={store} store={store} lines={storeLines} liveFor={liveFor} />)}
          </div>
          <p className="mt-8 text-center text-[12px] leading-5 text-neutral-500">Prices are what each store listed at the time or date shown. Sizes, stock and the final price are confirmed by the store. Where a store allows it, your browser asks that store for live prices, sizes and stock while this page is open (no cookies are sent). Your shopping bag is kept in this browser only.</p>
        </>
      ) : (
        <div className="mt-10 grid place-items-center bg-[#F3F2EF] px-6 py-20 text-center">
          <div>
            <ShoppingBag size={36} strokeWidth={1.2} className="mx-auto text-neutral-400" />
            <h2 className="mt-5 font-serif text-2xl">Your shopping bag is empty.</h2>
            <p className="mx-auto mt-3 max-w-md text-[14px] text-neutral-600">Tap &ldquo;Add to shopping bag&rdquo; under any piece and it lands here, sorted by store.</p>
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
