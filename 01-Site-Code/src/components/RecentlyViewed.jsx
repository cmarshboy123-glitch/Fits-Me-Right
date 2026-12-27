import { Link } from 'react-router-dom'
import ProductGrid from './ProductGrid'
import { useRecentlyViewed } from '../utils/recentlyViewed'

// A row of the last pieces the shopper opened. Shows nothing until there is something to show.
export default function RecentlyViewed({ exclude = null, limit = 4 }) {
  const items = useRecentlyViewed().filter((product) => String(product.id) !== String(exclude))
  if (items.length === 0) return null
  return (
    <section aria-labelledby="recently-viewed-title" className="mt-20 border-t border-neutral-200 pt-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="recently-viewed-title" className="font-serif text-2xl sm:text-3xl">Recently viewed</h2>
        <Link to="/recently-viewed" className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[.16em] underline underline-offset-[6px]">View all {items.length > limit ? items.length : ''}</Link>
      </div>
      <ProductGrid products={items.slice(0, limit)} live />
    </section>
  )
}
