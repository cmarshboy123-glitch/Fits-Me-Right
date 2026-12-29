import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ORDER_STATUS } from '../data/services'
import { FormMessage, submitClass } from '../components/AuthForm'
import { AddressLines, dayOf, money, OrderItems, QuoteTotals, storeLink, Timeline } from '../components/orders/parts'
import { safeLink, smallLabel, textButton } from '../components/lookbook/shared'
import { eyebrow, linkButton } from '../components/stylists/parts'

export default function OrderDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const justPaid = params.get('paid') === '1'
  const { user, status, authApi } = useAuth()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const signedIn = Boolean(user)

  useEffect(() => { document.title = 'Your order | Fits Me Right' }, [])
  // Back from Stripe's page: ask the server to look at the payment, a few times if it isn't there yet.
  useEffect(() => {
    if (!signedIn) return undefined
    let stopped = false
    let timer = 0
    const load = async (tries) => {
      try {
        const { order: found } = await authApi(`/api/orders/${id}${justPaid ? '/check' : ''}`, justPaid ? { method: 'POST' } : {})
        if (stopped) return
        setOrder(found)
        if (justPaid && found.status === 'quoted' && tries > 0) timer = window.setTimeout(() => load(tries - 1), 3000)
      } catch (failure) {
        if (stopped) return
        // Just after paying, one failed look is no reason for alarm: show the order and try again.
        if (justPaid && tries > 0) timer = window.setTimeout(() => load(tries - 1), 3000)
        else setError(justPaid ? 'We couldn’t check your payment just now. If you paid, you don’t need to pay again: we’ll email you as soon as it’s confirmed.' : failure.message)
      }
    }
    load(4)
    // Coming back with the browser's Back button can show the page as it was left, with its button still busy.
    const back = (event) => { if (event.persisted) { setBusy(false); load(0) } }
    window.addEventListener('pageshow', back)
    return () => { stopped = true; window.clearTimeout(timer); window.removeEventListener('pageshow', back) }
  }, [signedIn, authApi, id, justPaid])

  if (!user && status !== 'checking') return <Navigate to="/sign-in" replace state={{ from: `/orders/${id}${justPaid ? '?paid=1' : ''}` }} />
  if (!order) return <section className="mx-auto min-h-[60vh] max-w-2xl px-4 py-20 text-center">{error ? <><FormMessage>{error}</FormMessage><Link to="/orders" className={`${linkButton} mt-4`}>Your orders</Link></> : <p className="text-sm text-neutral-500" role="status">Loading…</p>}</section>

  const pay = async () => {
    setBusy(true)
    setError(null)
    try {
      const { url } = await authApi(`/api/orders/${id}/pay`, { method: 'POST', body: { quoteVersion: order.quoteVersion } })
      window.location.assign(url)
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }
  const cancel = async () => {
    if (!window.confirm('Cancel this request? You haven’t been charged.')) return
    setBusy(true)
    setError(null)
    try {
      setOrder((await authApi(`/api/orders/${id}/cancel`, { method: 'POST' })).order)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  const [title, words] = ORDER_STATUS[order.status] || [order.status, '']
  const waiting = justPaid && order.status === 'quoted'
  const expired = order.quoteExpiresAt && new Date(order.quoteExpiresAt) <= new Date()

  return (
    <section className="mx-auto min-h-[70vh] max-w-2xl px-4 py-14 lg:py-20">
      <div className="text-center" role="status">
        <p className={eyebrow}>Order {order.reference}</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">{waiting ? 'Checking your payment…' : `${title}.`}</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">{waiting ? 'This usually takes a few seconds. You don’t need to pay again: we’ll email you as soon as it’s confirmed.' : words}</p>
      </div>
      {order.message && <div className="mt-8 border border-neutral-300 bg-white p-5"><p className={smallLabel}>From us</p><p className="whitespace-pre-line text-[14px] leading-6">{order.message}</p></div>}

      {order.tracking.length > 0 && (
        <div className="mt-8"><h2 className="mb-2 font-serif text-xl">Tracking</h2>
          <ul className="text-[13px]">{order.tracking.map((entry, index) => <li key={index} className="flex flex-wrap items-center gap-x-4 border-t border-neutral-200 py-2"><span className="font-medium">{entry.store}</span>{entry.number && <span className="break-all">{entry.number}</span>}{safeLink(entry.url) && <a href={safeLink(entry.url)} target="_blank" rel="noopener noreferrer" className={storeLink}>Track it <ExternalLink size={11} /></a>}</li>)}</ul>
        </div>
      )}

      <div className="mt-10"><h2 className="mb-2 font-serif text-xl">Pieces</h2><OrderItems items={order.items} prices={order.quote?.prices} /></div>
      {order.quote && (
        <>
          <QuoteTotals order={order} />
          {order.refundedCents > 0 && <p className="mt-2 text-right text-[13px]">Refunded: {money(order.refundedCents)}</p>}
          <dl className="mt-6 grid gap-4 text-[14px] leading-6">
            <div><dt className={smallLabel}>When to expect it</dt><dd>{order.quote.arrival}</dd></div>
            <div><dt className={smallLabel}>Returns and refunds</dt><dd className="whitespace-pre-line">{order.quote.returns}</dd></div>
            {order.quote.note && <div><dt className={smallLabel}>Note</dt><dd className="whitespace-pre-line">{order.quote.note}</dd></div>}
          </dl>
        </>
      )}

      <div className="mt-8"><FormMessage>{error}</FormMessage></div>
      {order.status === 'quoted' && !waiting && (
        <div className="mt-4">
          {expired ? <p className="text-[13px] leading-5 text-neutral-700">This quote has run out, because store prices change. <Link to="/contact" className="underline underline-offset-4">Ask us to refresh it</Link>.</p> : (
            <>
              <button type="button" onClick={pay} disabled={busy} className={submitClass}>{busy ? 'One moment…' : `Accept and pay ${money(order.totalCents)}`}</button>
              <p className="mt-3 text-center text-[12px] leading-5 text-neutral-500">Good until {dayOf(order.quoteExpiresAt)}. You pay on Stripe’s secure page; we never see your card number.</p>
            </>
          )}
        </div>
      )}
      {['requested', 'quoted'].includes(order.status) && !waiting && <p className="mt-2 text-center"><button type="button" onClick={cancel} disabled={busy} className={textButton}>Cancel this request</button></p>}

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <div><h2 className="mb-2 font-serif text-xl">Delivery address</h2><AddressLines address={order.address} /></div>
        {order.note && <div><h2 className="mb-2 font-serif text-xl">Your note</h2><p className="whitespace-pre-line text-[13px] leading-5">{order.note}</p></div>}
      </div>
      <div className="mt-10"><h2 className="mb-2 font-serif text-xl">What’s happened</h2><Timeline events={order.events || []} /></div>
      <p className="mt-8 text-center"><Link to="/orders" className={linkButton}>All your orders</Link></p>
    </section>
  )
}
