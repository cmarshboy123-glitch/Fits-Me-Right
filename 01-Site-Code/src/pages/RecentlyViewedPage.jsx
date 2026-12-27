import { Clock, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { clearRecent, useRecentlyViewed } from '../utils/recentlyViewed'

export default function RecentlyViewedPage() {
  const items = useRecentlyViewed()
  return (
    <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium uppercase tracking-[.22em] text-neutral-500">Only on this device</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">Recently viewed.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">The last 24 pieces you opened, newest first. We check each price with the store where it lets us; otherwise it’s as of the date shown.</p>
      </div>
      {items.length > 0 ? (
        <>
          <div className="mb-6 mt-10 flex items-center justify-between gap-4 border-b border-neutral-200">
            <p className="text-[11px] uppercase tracking-[.16em]">{items.length} {items.length === 1 ? 'piece' : 'pieces'}</p>
            <button type="button" onClick={clearRecent} className="inline-flex min-h-11 items-center gap-2 text-[11px] uppercase tracking-[.16em] text-neutral-500 hover:text-black"><Trash2 size={14} aria-hidden="true" /> Clear list</button>
          </div>
          <ProductGrid products={items} live />
        </>
      ) : (
        <div className="mt-12 text-center">
          <Clock size={36} strokeWidth={1.2} className="mx-auto text-neutral-400" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-2xl">Nothing here yet.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-neutral-600">When you open a piece at its store, it’s kept here so you can find it again.</p>
          <Link to="/shop" className="mt-5 inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[.14em] underline underline-offset-[6px]">Browse the shop</Link>
        </div>
      )}
    </section>
  )
}
