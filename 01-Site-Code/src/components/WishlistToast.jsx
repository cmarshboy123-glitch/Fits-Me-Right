import { Heart, Share2, ShoppingBag, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'
import { useBag } from '../context/BagContext'
import { dismissShareNotice, useShareNotice } from '../utils/share'

// A small confirmation at the bottom left after a heart or "Add to shopping bag" is tapped, with a link to the wishlist or
// the bag (whichever was tapped last). It also says when a shared link has been copied. It is announced to screen readers (role="status") and disappears on its
// own after a few seconds.
export default function WishlistToast() {
  const wishlist = useWishlist()
  const bag = useBag()
  const shared = useShareNotice()
  const { pathname } = useLocation()

  const latest = [wishlist.notice && { ...wishlist.notice, kind: 'wishlist' }, bag.notice, shared].filter(Boolean).sort((a, b) => b.id - a.id)[0]
  const isBag = latest?.kind === 'bag'
  const isShare = latest?.kind === 'share'
  const dismiss = () => { dismissShareNotice(); wishlist.dismissNotice(); bag.dismissNotice() }
  const Icon = isShare ? Share2 : isBag ? ShoppingBag : Heart
  const where = isBag ? '/bag' : '/wishlist'
  const count = isBag ? bag.count : wishlist.count
  const message = isShare ? latest.message : isBag
    ? (latest?.saved ? (latest.count === 0 ? 'Already in your shopping bag' : 'Added to your shopping bag') : 'Removed from your shopping bag')
    : (latest?.saved ? 'Saved to your wishlist' : 'Removed from your wishlist')

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-4 left-4 right-[9.5rem] z-[95] sm:right-auto sm:max-w-sm">
      {latest && (
        <div key={`${latest.kind}-${latest.id}`} className="pointer-events-auto flex items-center gap-3 bg-neutral-950 px-4 py-3 text-white shadow-lg">
          <Icon size={16} strokeWidth={1.5} fill={!isBag && !isShare && latest.saved ? 'currentColor' : 'none'} className="shrink-0" />
          <p className="min-w-0 flex-1 text-[13px] leading-5">
            <span className="block">{message}</span>
            {latest.name && latest.count !== 0 && <span className="block truncate text-[11px] text-neutral-400">{latest.name}</span>}
          </p>
          {latest.saved && pathname !== where && (
            <Link to={where} onClick={dismiss} className="shrink-0 text-[11px] uppercase tracking-[.14em] underline underline-offset-4">View{count > 1 ? ` (${count})` : ''}</Link>
          )}
          <button type="button" onClick={dismiss} aria-label="Dismiss" className="grid h-8 w-8 shrink-0 place-items-center text-neutral-400 hover:text-white"><X size={15} /></button>
        </div>
      )}
    </div>
  )
}
