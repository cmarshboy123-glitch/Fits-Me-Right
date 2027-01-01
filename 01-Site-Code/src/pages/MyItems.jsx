import { BookOpen, ChevronRight, Clock, Heart, Package, Receipt, ShoppingBag, Sparkles, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'
import { useBag } from '../context/BagContext'
import { useLookBook } from '../context/LookBookContext'
import { useStyle } from '../context/StyleContext'
import { useAuth } from '../context/AuthContext'
import { ORDERS_OPEN } from '../data/services'
import { useRecentlyViewed } from '../utils/recentlyViewed'

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

// My items: one place for everything the shopper keeps on Fits Me Right, as a phone app would have it.
export default function MyItems() {
  const { count: saved } = useWishlist()
  const { count: inBag } = useBag()
  const { looks, purchases, advice } = useLookBook()
  const { profiles } = useStyle()
  const { user } = useAuth()
  const recent = useRecentlyViewed()
  useEffect(() => { document.title = 'My items | Fits Me Right' }, [])

  const rows = [
    [Heart, 'Wishlist', '/wishlist', saved ? plural(saved, 'saved piece') : 'Tap the heart on anything you like'],
    [ShoppingBag, 'Shopping bag', '/bag', inBag ? plural(inBag, 'piece') + ' to buy, sorted by store' : 'Pieces you plan to buy, sorted by store'],
    ...(ORDERS_OPEN ? [[Package, 'Orders', '/orders', 'Pieces you asked us to buy for you']] : []),
    [Clock, 'Recently viewed', '/recently-viewed', recent.length ? plural(recent.length, 'piece') + ' you opened' : 'Pieces you open are kept here'],
    [BookOpen, 'Looks', '/look-book', looks.length ? plural(looks.length, 'look') : 'Put saved pieces together into outfits'],
    [Receipt, 'Purchase history', '/look-book?tab=purchases', purchases.length ? plural(purchases.length, 'purchase') : 'What you bought, the size and how it fit'],
    [Sparkles, 'Styling advice', '/look-book?tab=advice', advice.length ? plural(advice.length, 'note') + (user ? ', plus advice from your stylists' : '') : user ? 'Your notes and advice from your stylists' : 'Tips worth remembering'],
    [UserRound, 'Style profiles', '/profiles', profiles.length ? plural(profiles.length, 'profile') : 'Saved Style Edit choices'],
  ]

  return (
    <section className="mx-auto min-h-[70vh] max-w-2xl px-4 py-14 lg:py-20">
      <div className="text-center">
        <p className="text-[11px] font-medium uppercase tracking-[.22em] text-neutral-500">Saved by you</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">My items.</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">
          {user
            ? <>Signed in as {user.email}. Your Look Book and wishlist are kept on your account; your shopping bag, recently viewed pieces and style profiles stay on this device.</>
            : <>Kept on this device. <Link to="/sign-in" className="underline underline-offset-4">Sign in</Link> to keep your Look Book and wishlist on every device.</>}
        </p>
      </div>
      <ul className="mt-10 border-t border-neutral-300">
        {rows.map(([Icon, label, to, detail]) => (
          <li key={label} className="border-b border-neutral-200">
            <Link to={to} className="flex min-h-[68px] items-center gap-4 px-1 py-3 transition hover:bg-neutral-50">
              <Icon size={20} strokeWidth={1.4} aria-hidden="true" className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold uppercase tracking-[.14em]">{label}</span>
                <span className="mt-0.5 block truncate text-[13px] text-neutral-600">{detail}</span>
              </span>
              <ChevronRight size={18} strokeWidth={1.4} aria-hidden="true" className="shrink-0 text-neutral-400" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
