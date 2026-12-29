import { useState } from 'react'
import { Check, ExternalLink, Heart, Plus, Search, Share2 } from 'lucide-react'
import ShoeArt from './ShoeArt'
import GarmentArt from './GarmentArt'
import { useWishlist } from '../context/WishlistContext'
import { useBag } from '../context/BagContext'
import { retailerSearchUrl } from '../utils/retailers'
import { isAffiliateLink, outboundRel } from '../utils/affiliate'
import { formatPrice } from '../utils/currency'
import { checkedAt, useLivePrice } from '../utils/livePrice'
import { viewHandlers } from '../utils/recentlyViewed'
import { shareProduct } from '../utils/share'
import { photoProps } from '../utils/photos'

export default function ProductCard({ product, live: checkLive = false }) {
  const { isSaved, toggle } = useWishlist()
  const bag = useBag()
  const { ref, live } = useLivePrice(product, checkLive)
  const isRetailerPhoto = /^https?:\/\//.test(product.imageUrl || '')
  const [photoFailed, setPhotoFailed] = useState(false)
  // Anything on the generic department placeholder (or whose retailer photo just
  // failed to load) gets a color-matched illustration instead: a shoe silhouette
  // for Shoes, a garment/jewelry/accessory silhouette for everything else. A
  // hand-curated /assets/unique or /assets/catalog image is neither of those,
  // so it still just renders as a normal photo below.
  const isShoe = product.category === 'Shoes'
  const isPlaceholder = !product.imageUrl || /department-(shoes|clothing|jewelry)/.test(product.imageUrl)
  const useArt = photoFailed || isPlaceholder
  const saved = isSaved(product.id)
  const verifiedDate = product.verifiedAt
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${product.verifiedAt}T00:00:00Z`))
    : null

  const shortDate = product.verifiedAt
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${product.verifiedAt}T00:00:00Z`))
    : null

  // Every product opens somewhere real: an exact, hand-verified item page when we have
  // one, otherwise a live search at that retailer for this item so nothing dead-ends.
  // A brand that only repeats the store name ("Vessi" / "Vessi Footwear") is just noise on a small card.
  const norm = (text) => String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const showBrand = Boolean(product.brand) && norm(product.brand) !== norm(product.vendor) && !norm(product.brand).includes(norm(product.vendor)) && !norm(product.vendor).includes(norm(product.brand))
  const isExact = Boolean(product.productUrl)
  const searchUrl = isExact ? null : retailerSearchUrl(product)
  const hasLink = isExact || (searchUrl && searchUrl !== '#')
  const linkUrl = product.productUrl || searchUrl

  return (
    <article ref={ref} className="group min-w-0 bg-transparent">
      {/* Editorial layout: a quiet grey stage, the whole item shown, details in small type underneath. */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F3F2EF]">
        {useArt ? (
          isShoe ? <ShoeArt name={product.name} color={product.color} /> : <GarmentArt category={product.category} name={product.name} gender={product.gender} color={product.color} />
        ) : isRetailerPhoto ? (
          // The retailer's own product photo, loaded straight from their CDN.
          // Product shots are on white, so show the whole item instead of cropping
          // (multiply lets the white blend into the grey stage), and fall back to the
          // illustration if the image ever disappears.
          <img
            {...photoProps(product.imageUrl, '(min-width: 1440px) 336px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 46vw')}
            alt={`${product.brand} ${product.name}`}
            className="h-full w-full object-contain p-4 mix-blend-multiply transition duration-700 group-hover:scale-[1.03]"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(event) => { event.currentTarget.onerror = null; setPhotoFailed(true) }}
          />
        ) : (
          <img
            {...photoProps(product.imageUrl, '(min-width: 1440px) 336px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 46vw')}
            alt={`Original product-specific catalog rendering of ${product.color ? `${product.color} ` : ''}${product.name}`}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            loading="lazy"
          />
        )}
        {hasLink && <a href={linkUrl} target="_blank" rel={outboundRel(linkUrl)} {...viewHandlers(product)} aria-label={`${isExact ? 'View' : 'Search for'} ${product.name} at ${product.vendor}`} className="absolute inset-0" tabIndex={-1} />}
        <button
          type="button"
          onClick={() => toggle(product)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from your wishlist` : `Save ${product.name} to your wishlist`}
          className="absolute right-1 top-1 z-10 grid h-11 w-11 place-items-center"
        >
          {/* A pale disc behind each icon keeps it visible on dark photos. */}
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/80"><Heart size={18} strokeWidth={1.4} fill={saved ? '#111' : 'none'} stroke="#111" /></span>
        </button>
        {isExact && (
          <button type="button" onClick={() => shareProduct(product)} aria-label={`Share ${product.name}`} title="Share" className="absolute right-1 top-11 z-10 grid h-11 w-11 place-items-center">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/80"><Share2 size={16} strokeWidth={1.4} stroke="#111" aria-hidden="true" /></span>
          </button>
        )}
      </div>
      <div className="pt-3">
        <p className="truncate text-[10px] uppercase tracking-[.16em] text-neutral-500">{product.vendor}{showBrand ? ` · ${product.brand}` : ''}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.75em] text-[13px] leading-snug text-neutral-950">{product.name}</h3>
        <p className="mt-1 text-[13px] text-neutral-950">{formatPrice(live ? { ...product, price: live.price } : product)} <span className="text-[10px] uppercase tracking-wide text-neutral-500">· {live ? checkedAt(live) : shortDate ? `as of ${shortDate}` : 'example price'}</span></p>
        {live && live.price !== Number(product.price) && <p className="mt-0.5 text-[11px] text-neutral-600">Was {formatPrice(product)}{shortDate ? ` on ${shortDate}` : ''}</p>}
        {live?.soldOut && <p className="mt-0.5 text-[11px] font-medium text-red-800">Sold out at {product.vendor} right now</p>}
        {/* Boutique card: store, name, price with its date, one link and Add to shopping bag. Sizes and delivery notes live on the store's page. */}
        {hasLink ? (
          <a href={linkUrl} target="_blank" rel={outboundRel(linkUrl)} {...viewHandlers(product)} title={isExact ? (verifiedDate ? `Item page verified ${verifiedDate}. The store confirms live price, size and stock.` : 'The store confirms live price, size and stock.') : `Opens ${product.vendor}’s search for this item.`} className="mt-0.5 inline-flex min-h-10 items-center gap-1.5 text-[10px] uppercase tracking-[.14em] text-neutral-700 underline decoration-neutral-300 underline-offset-[5px] transition hover:text-black hover:decoration-neutral-950">
            {isExact ? <>View at {product.vendor} <ExternalLink size={11} className="shrink-0" /></> : <>Search at {product.vendor} <Search size={11} className="shrink-0" /></>}
          </a>
        ) : (
          <span className="mt-0.5 inline-flex min-h-10 items-center text-[10px] uppercase tracking-[.14em] text-neutral-400">Retailer link coming soon</span>
        )}
        {isExact && (
          <button type="button" onClick={() => bag.toggle(product)} aria-pressed={bag.inBag(product.id)} aria-label={bag.inBag(product.id) ? `Remove ${product.name} from your shopping bag` : `Add ${product.name} to your shopping bag`} className="flex min-h-9 items-center gap-1.5 text-[10px] uppercase tracking-[.14em] text-neutral-500 transition hover:text-black">
            {bag.inBag(product.id) ? <><Check size={11} className="shrink-0" /> In your shopping bag</> : <><Plus size={11} className="shrink-0" /> Add to shopping bag</>}
          </button>
        )}
        {hasLink && !isExact && <p className="text-[10px] leading-4 text-neutral-500">Sample listing: opens the store&rsquo;s search, not a specific item.</p>}
        {hasLink && isAffiliateLink(linkUrl) && <p className="text-[10px] leading-4 text-neutral-500">Affiliate link: we may earn a commission.</p>}
      </div>
    </article>
  )
}
