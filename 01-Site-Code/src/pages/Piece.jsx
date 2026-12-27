import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import RecentlyViewed from '../components/RecentlyViewed'
import { getRealProducts } from '../services/catalogService'
import { recordView } from '../utils/recentlyViewed'

// Where a shared link lands: one piece, with the same card as the shop. Pieces come and go as the stores' lists are
// refreshed, so a link to one that has left the catalog says so instead of showing an old price.
export default function Piece() {
  const { id } = useParams()
  const [result, setResult] = useState({ id: null, product: null })

  useEffect(() => {
    let stale = false
    getRealProducts()
      .then((catalog) => catalog.find((product) => String(product.id) === id) || null)
      .catch(() => null)
      .then((product) => {
        if (stale) return
        setResult({ id, product })
        if (product) {
          document.title = `${product.name} | Fits Me Right`
          recordView(product)
        }
      })
    return () => { stale = true }
  }, [id])

  const loading = result.id !== id
  const { product } = result

  return (
    <section className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      {loading ? (
        <div role="status" aria-label="Loading this piece…" className="mx-auto max-w-sm animate-pulse">
          <div className="mx-auto h-8 w-2/3 bg-neutral-200" />
          <div className="mt-8 aspect-[3/4] bg-[#F3F2EF]" />
        </div>
      ) : product ? (
        <>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[.22em] text-neutral-500">Found on Fits Me Right</p>
            <h1 className="mt-3 font-serif text-3xl sm:text-4xl">A piece worth a look.</h1>
            <p className="mt-4 text-sm leading-6 text-neutral-600">It’s sold by {product.vendor}, not by us. The store confirms the live price, size and stock.</p>
          </div>
          <div className="mx-auto mt-8 max-w-sm"><ProductCard key={product.id} product={product} live /></div>
          <div className="mt-8 flex flex-wrap justify-center gap-x-8">
            <Link to={`/shop?store=${encodeURIComponent(product.vendor)}`} className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[.16em] underline underline-offset-[6px]">More from {product.vendor}</Link>
            <Link to="/shop" className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[.16em] underline underline-offset-[6px]">Shop every store</Link>
          </div>
        </>
      ) : (
        <div className="mx-auto max-w-md py-10 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl">This piece isn’t here any more.</h1>
          <p className="mt-4 text-sm leading-6 text-neutral-600">It may have sold out, or left the store’s list since the link was shared.</p>
          <Link to="/shop" className="mt-6 inline-flex min-h-12 items-center bg-black px-7 text-xs font-semibold uppercase tracking-[.14em] text-white">Browse the shop</Link>
        </div>
      )}
      {!loading && <RecentlyViewed exclude={id} />}
    </section>
  )
}
