import ProductCard from './ProductCard'

const GRID = 'grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 lg:grid-cols-4'

// `live` asks each piece's store for its price as the card comes into view (see utils/livePrice.js).
export default function ProductGrid({ products, live = false }) {
  return (
    <div className={GRID}>
      {products.map((product) => <ProductCard key={product.id} product={product} live={live} />)}
    </div>
  )
}

// Grey placeholder cards in the same shape as real ones, shown while the catalog loads, so the page doesn't jump.
export function ProductGridSkeleton({ count = 8, label = 'Loading pieces…' }) {
  return (
    <div className={GRID} aria-busy="true" role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="animate-pulse" aria-hidden="true">
          <div className="aspect-[3/4] bg-[#F3F2EF]" />
          <div className="mt-3 h-2.5 w-1/3 bg-neutral-200" />
          <div className="mt-2 h-3 w-4/5 bg-neutral-200" />
          <div className="mt-2 h-3 w-1/4 bg-neutral-200" />
        </div>
      ))}
    </div>
  )
}
