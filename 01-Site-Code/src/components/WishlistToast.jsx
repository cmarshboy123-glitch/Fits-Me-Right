import { Heart, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'

// A small confirmation at the bottom left after a heart is tapped, with a link to the wishlist.
// It is announced to screen readers (role="status") and disappears on its own after a few seconds.
export default function WishlistToast() {
  const { notice, dismissNotice, count } = useWishlist()
  const { pathname } = useLocation()

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-4 left-4 right-[9.5rem] z-[95] sm:right-auto sm:max-w-sm">
      {notice && (
        <div key={notice.id} className="pointer-events-auto flex items-center gap-3 bg-neutral-950 px-4 py-3 text-white shadow-lg">
          <Heart size={16} strokeWidth={1.5} fill={notice.saved ? 'currentColor' : 'none'} className="shrink-0" />
          <p className="min-w-0 flex-1 text-[13px] leading-5">
            <span className="block">{notice.saved ? 'Saved to your wishlist' : 'Removed from your wishlist'}</span>
            <span className="block truncate text-[11px] text-neutral-400">{notice.name}</span>
          </p>
          {notice.saved && pathname !== '/wishlist' && (
            <Link to="/wishlist" onClick={dismissNotice} className="shrink-0 text-[11px] uppercase tracking-[.14em] underline underline-offset-4">View{count > 1 ? ` (${count})` : ''}</Link>
          )}
          <button type="button" onClick={dismissNotice} aria-label="Dismiss" className="grid h-8 w-8 shrink-0 place-items-center text-neutral-400 hover:text-white"><X size={15} /></button>
        </div>
      )}
    </div>
  )
}
