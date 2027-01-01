import { useEffect, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ORDER_STATUS } from '../data/services'
import { FormMessage } from '../components/AuthForm'
import { dayOf, money } from '../components/orders/parts'
import { eyebrow, linkButton } from '../components/stylists/parts'

export default function Orders() {
  const { user, status, authApi } = useAuth()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)
  const signedIn = Boolean(user)
  useEffect(() => { document.title = 'Your orders | Fits Me Right' }, [])
  useEffect(() => { if (signedIn) authApi('/api/orders').then(({ orders: list }) => setOrders(list)).catch((failure) => setError(failure.message)) }, [signedIn, authApi])
  if (!user && status !== 'checking') return <Navigate to="/sign-in" replace state={{ from: '/orders' }} />
  return (
    <section className="mx-auto min-h-[70vh] max-w-2xl px-4 py-14 lg:py-20">
      <div className="text-center"><p className={eyebrow}>Your account</p><h1 className="mt-3 font-serif text-3xl sm:text-4xl">Your orders.</h1></div>
      <div className="mt-8"><FormMessage>{error}</FormMessage></div>
      {orders === null ? !error && <p className="text-center text-sm text-neutral-500" role="status">Loading…</p> : orders.length === 0 ? (
        <p className="text-center text-sm text-neutral-600">No orders yet. Pieces you bought yourself are in <Link to="/look-book?tab=purchases" className="underline underline-offset-4">Purchases</Link>.</p>
      ) : (
        <ul className="border-t border-neutral-300">
          {orders.map((order) => (
            <li key={order.id} className="border-b border-neutral-200">
              <Link to={`/orders/${order.id}`} className="flex min-h-[68px] items-center gap-4 px-1 py-3 transition hover:bg-neutral-50">
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold uppercase tracking-[.14em]">{ORDER_STATUS[order.status]?.[0] || order.status}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-neutral-600">{order.items.map((item) => item.name).join(', ')}</span>
                  <span className="block text-[12px] text-neutral-500">{order.reference} · {dayOf(order.createdAt)}{order.totalCents ? ` · ${money(order.totalCents)}` : ''}</span>
                </span>
                <ChevronRight size={18} strokeWidth={1.4} aria-hidden="true" className="shrink-0 text-neutral-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-center"><Link to="/bag" className={linkButton}>Your shopping bag</Link></p>
    </section>
  )
}
