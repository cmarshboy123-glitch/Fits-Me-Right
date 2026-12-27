import { Heart, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { useWishlist } from '../context/WishlistContext'
import { canBag, useBag } from '../context/BagContext'
import { isDollar } from '../utils/currency'
import { useLivePrices } from '../utils/livePrice'

const money = (amount) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export default function Wishlist() {
  const { items, clear } = useWishlist()
  const bag = useBag()
  const liveFor = useLivePrices()
  const bagReady = items.filter((item) => canBag(item) && !bag.inBag(item.id))
  // Like a basket total: the dollar prices shown on the cards (other currencies are left out, and it says so),
  // and how many stores the pieces come from, since each is bought on its own store's site.
  const dollarItems = items.filter((item) => isDollar(item))
  const dollarTotal = dollarItems.reduce((sum, item) => sum + (liveFor(item)?.price ?? Number(item.price || 0)), 0)
  const storeCount = new Set(items.map((item) => item.vendor)).size

  return (
    <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">Saved by you</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Your wishlist.</h1>
          <p className="mt-4 max-w-xl leading-7 text-neutral-600">Everything you’ve hearted across the marketplace, kept in one place on this device (and on your account when you’re signed in).</p>
        </div>
        {items.length > 0 && (
          <button onClick={() => { if (window.confirm(`Remove all ${items.length} saved ${items.length === 1 ? 'item' : 'items'} from your wishlist?`)) clear() }} className="flex items-center gap-2 text-xs font-bold text-neutral-500 hover:text-black">
            <Trash2 size={15} /> CLEAR ALL
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-6 py-4"><p className="text-sm"><span className="font-bold">{items.length} SAVED ITEM{items.length === 1 ? '' : 'S'}</span><span className="text-neutral-600"> · {dollarItems.length === items.length ? '' : 'dollar items '}{money(dollarTotal)} at listed prices · from {storeCount} {storeCount === 1 ? 'store' : 'stores'}</span></p><div className="flex flex-wrap gap-x-6">{bagReady.length > 0 && <button type="button" onClick={() => bag.add(bagReady)} className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[.14em] underline underline-offset-[6px]">Add {bagReady.length === 1 ? 'it' : `all ${bagReady.length}`} to your shopping bag</button>}<Link to="/look-book" className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[.14em] underline underline-offset-[6px]">Put them together in your Look Book</Link></div></div>
          <ProductGrid products={items} live />
        </>
      ) : (
        <div className="mt-10 grid place-items-center rounded-3xl bg-neutral-100 px-6 py-24 text-center">
          <div>
            <Heart size={40} className="mx-auto text-neutral-300" strokeWidth={1.3} />
            <h2 className="mt-5 text-2xl font-black">Nothing saved yet.</h2>
            <p className="mx-auto mt-3 max-w-md text-neutral-600">Tap the heart on any item while you browse to keep it here for later.</p>
            <Link to="/shop" className="mt-7 inline-block rounded-full bg-black px-7 py-4 text-sm font-bold text-white">BROWSE THE MARKETPLACE</Link>
          </div>
        </div>
      )}
    </section>
  )
}
