import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import OwnerPage from '../components/OwnerPage'
import { FormMessage } from '../components/AuthForm'
import { AddressLines, dayOf, money, OrderItems, QuoteTotals, Timeline } from '../components/orders/parts'
import { field, primaryButton, smallLabel, textButton } from '../components/lookbook/shared'

const GROUPS = [
  ['To quote', ['requested']], ['Waiting for payment', ['quoted']], ['To buy', ['paid']], ['Bought', ['placed']], ['On the way', ['sent']],
  ['Finished', ['completed', 'refunded', 'cancelled', 'declined']],
]
// "1,234.50" -> 123450 cents, without any rounding surprises; null when it isn't an amount.
export const toCents = (value) => {
  const match = /^\$?(\d{1,6})(?:\.(\d{1,2}))?$/.exec(String(value).replace(/,/g, '').trim())
  return match ? Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0')) : null
}
const fromCents = (cents) => (typeof cents === 'number' ? (cents / 100).toFixed(2) : '')

function QuoteForm({ order, act, busy }) {
  const old = order.quote
  const [prices, setPrices] = useState(() => order.items.map((item, index) => ({ gone: old ? old.prices[index] === null : false, value: fromCents(old?.prices[index]) })))
  const [more, setMore] = useState({ delivery: fromCents(old?.deliveryCents), tax: fromCents(old?.taxCents), fee: fromCents(old?.feeCents), arrival: old?.arrival || '', returns: old?.returns || '', note: old?.note || '' })
  const set = (key) => (event) => { const { value } = event.target; setMore((current) => ({ ...current, [key]: value })) }
  const setPrice = (index, change) => setPrices((list) => list.map((entry, at) => (at === index ? { ...entry, ...change } : entry)))
  const cents = { delivery: toCents(more.delivery), tax: toCents(more.tax), fee: toCents(more.fee) }
  const each = prices.map((entry) => (entry.gone ? null : toCents(entry.value)))
  const ready = prices.every((entry, index) => entry.gone || each[index]) && each.some(Boolean) && Object.values(cents).every((value) => value !== null)
  const total = ready ? order.items.reduce((sum, item, index) => sum + (each[index] ?? 0) * item.qty, cents.delivery + cents.tax + cents.fee) : null
  const submit = (event) => {
    event.preventDefault()
    if (!ready || !window.confirm(`Send this quote for ${money(total)}? The shopper gets an email and can pay it straight away.`)) return
    act('quote', { prices: each, deliveryCents: cents.delivery, taxCents: cents.tax, feeCents: cents.fee, arrival: more.arrival, returns: more.returns, note: more.note })
  }
  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 border-t border-neutral-300 pt-5">
      <h3 className="font-serif text-xl">{old ? 'Change the quote' : 'Your quote'}</h3>
      {order.items.map((item, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-[1fr_9rem_9rem] sm:items-end">
          <p className="text-[13px] leading-5">{item.name}, {item.size}<span className="block text-neutral-500">{item.vendor}{item.qty > 1 ? ` · ${item.qty} wanted, price for one` : ''}</span></p>
          <label><span className={smallLabel}>Price ($)</span><input inputMode="decimal" value={prices[index].value} disabled={prices[index].gone} required={!prices[index].gone} onChange={(event) => setPrice(index, { value: event.target.value })} className={`${field} disabled:bg-neutral-100`} /></label>
          <label className="flex min-h-11 items-center gap-2 text-[13px]"><input type="checkbox" checked={prices[index].gone} onChange={(event) => setPrice(index, { gone: event.target.checked })} className="h-5 w-5 accent-black" /> Not available</label>
        </div>
      ))}
      <div className="grid gap-4 sm:grid-cols-3">
        {[['delivery', 'Stores’ delivery ($)'], ['tax', 'Sales tax ($)'], ['fee', 'Our service fee ($)']].map(([key, label]) => <label key={key}><span className={smallLabel}>{label}</span><input inputMode="decimal" required value={more[key]} onChange={set(key)} placeholder="0.00" className={field} /></label>)}
      </div>
      <label><span className={smallLabel}>When the stores expect it to arrive</span><input required maxLength={200} value={more.arrival} onChange={set('arrival')} placeholder="e.g. Store A 3 to 5 days, Store B by June 4" className={field} /></label>
      <label><span className={smallLabel}>How returns and refunds work for this order</span><textarea required rows={3} maxLength={1500} value={more.returns} onChange={set('returns')} placeholder="Each store’s return window, who sends it back and who pays, and whether the service fee is refunded" className={`${field} py-2.5`} /></label>
      <label><span className={smallLabel}>Note to the shopper (optional)</span><textarea rows={2} maxLength={1500} value={more.note} onChange={set('note')} className={`${field} py-2.5`} /></label>
      <p className="text-[15px] font-semibold">{total === null ? 'Fill in every price to see the total. Put 0 where there’s no charge.' : `Total the shopper pays: ${money(total)}`}</p>
      <button type="submit" disabled={busy || !ready} className={primaryButton}>{old ? 'Send the new quote' : 'Send quote'}</button>
    </form>
  )
}

function MessageStep({ label, button, required = false, placeholder, busy, onSubmit, quiet = false }) {
  const [value, setValue] = useState('')
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(value) }} className="mt-5 grid gap-3 border-t border-neutral-200 pt-5">
      <label><span className={smallLabel}>{label}</span><textarea rows={2} maxLength={1000} required={required} value={value} onChange={(event) => setValue(event.target.value)} placeholder={placeholder} className={`${field} py-2.5`} /></label>
      <button type="submit" disabled={busy} className={quiet ? `${textButton} justify-self-start` : primaryButton}>{button}</button>
    </form>
  )
}

function TrackingForm({ order, act, busy }) {
  const stores = [...new Set(order.items.filter((item, index) => order.quote.prices[index] !== null).map((item) => item.vendor))]
  const [rows, setRows] = useState(() => stores.map((store) => order.tracking.find((entry) => entry.store === store) || { store, number: '', url: '' }))
  const set = (index, key) => (event) => { const { value } = event.target; setRows((list) => list.map((row, at) => (at === index ? { ...row, [key]: value } : row))) }
  return (
    <form onSubmit={(event) => { event.preventDefault(); act('sent', { tracking: rows.filter((row) => row.number || row.url) }) }} className="mt-5 grid gap-4 border-t border-neutral-200 pt-5">
      <p className="text-[13px] leading-5 text-neutral-600">Copy the tracking from each store’s email. You can add the others later.</p>
      {rows.map((row, index) => (
        <div key={row.store} className="grid gap-3 sm:grid-cols-2">
          <label><span className={smallLabel}>{row.store}: tracking number</span><input maxLength={80} value={row.number || ''} onChange={set(index, 'number')} className={field} /></label>
          <label><span className={smallLabel}>Tracking link</span><input type="url" maxLength={600} value={row.url || ''} onChange={set(index, 'url')} placeholder="https://" className={field} /></label>
        </div>
      ))}
      <button type="submit" disabled={busy || !rows.some((row) => row.number || row.url)} className={primaryButton}>{order.status === 'sent' ? 'Update tracking' : 'The stores have sent it'}</button>
    </form>
  )
}

function OwnerOrder({ summary, onChange }) {
  const { authApi } = useAuth()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const load = useCallback(() => authApi(`/api/owner/orders/${summary.id}`).then(({ order: found }) => setOrder(found)).catch((failure) => setError(failure.message)), [authApi, summary.id])
  const act = async (action, body = {}) => {
    setBusy(true)
    setError(null)
    try {
      const { order: updated } = await authApi(`/api/owner/orders/${summary.id}/${action}`, { method: 'POST', body })
      setOrder(updated)
      onChange(updated)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  const unpaid = ['requested', 'quoted'].includes(order?.status)
  return (
    <details onToggle={(event) => { if (event.currentTarget.open && !order) load() }} className="border border-neutral-300 bg-white p-5 sm:p-6">
      <summary className="flex min-h-11 cursor-pointer flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-serif text-xl">{summary.address.name}</span>
        <span className="text-[12px] text-neutral-500">{summary.reference} · {dayOf(summary.createdAt)} · {summary.items.length} {summary.items.length === 1 ? 'piece' : 'pieces'}{summary.totalCents ? ` · ${money(summary.totalCents)}` : ''}</span>
        {summary.test && <span className="w-full text-[13px] font-semibold text-red-800">Test order: nobody really paid. Don’t buy anything.</span>}
        {summary.attention && <span className="w-full text-[13px] font-semibold text-red-800">Payment problem: open to see it</span>}
      </summary>
      <div className="mt-4"><FormMessage>{error}</FormMessage></div>
      {!order ? !error && <p className="text-sm text-neutral-500" role="status">Loading…</p> : (
        <>
          {order.attention && <div className="mb-4 border border-red-200 bg-red-50 p-4 text-[13px] leading-5 text-red-900"><p className="whitespace-pre-line">{order.attention}</p><button type="button" disabled={busy} onClick={() => act('clear-attention')} className="mt-2 min-h-11 underline underline-offset-4">I’ve dealt with this</button></div>}
          <OrderItems items={order.items} prices={order.quote?.prices} />
          {order.quote && <QuoteTotals order={order} />}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div><h3 className={smallLabel}>Stores deliver to</h3><AddressLines address={order.address} /></div>
            <div className="text-[13px] leading-5"><h3 className={smallLabel}>Shopper</h3><a href={`mailto:${order.email}`} className="break-all underline underline-offset-2">{order.email}</a>{order.note && <p className="mt-2 whitespace-pre-line">“{order.note}”</p>}{order.paymentId && <p className="mt-2 break-all text-neutral-500">Stripe payment: {order.paymentId}{order.refundedCents > 0 ? ` · refunded ${money(order.refundedCents)}` : ''}</p>}</div>
          </div>
          {unpaid && <QuoteForm key={order.quoteVersion} order={order} act={act} busy={busy} />}
          {unpaid && <MessageStep quiet label="Or say why you can’t do it" button="Decline request" required busy={busy} onSubmit={(reason) => act('decline', { reason })} />}
          {order.status === 'paid' && <MessageStep label="Bought everything? Note to the shopper (optional)" button="Mark as bought" placeholder="e.g. anything that changed" busy={busy} onSubmit={(message) => act('placed', { message })} />}
          {['placed', 'sent'].includes(order.status) && <TrackingForm key={order.updatedAt} order={order} act={act} busy={busy} />}
          {order.status === 'sent' && <button type="button" disabled={busy} onClick={() => act('complete')} className={`${textButton} mt-3`}>Mark as delivered</button>}
          {['paid', 'placed', 'sent', 'completed'].includes(order.status) && <p className="mt-5 text-[12px] leading-5 text-neutral-500">To refund all or part of this, find the payment in Stripe and refund it there. The order updates and the shopper is emailed by itself.</p>}
          <div className="mt-6"><h3 className={smallLabel}>History</h3><Timeline events={order.events || []} /></div>
        </>
      )}
    </details>
  )
}

export default function OwnerOrders() {
  const { user, authApi } = useAuth()
  const [data, setData] = useState(null)
  const [group, setGroup] = useState(0)
  const [error, setError] = useState(null)
  const owner = Boolean(user?.owner)
  useEffect(() => { if (owner) authApi('/api/owner/orders').then(setData).catch((failure) => setError(failure.message)) }, [owner, authApi])
  const orders = data?.orders || []
  const inGroup = (index) => orders.filter((order) => GROUPS[index][1].includes(order.status))
  const problems = orders.filter((order) => order.attention)
  return (
    <OwnerPage title="Orders" intro="Check each piece on its store’s site, send a quote, and buy the pieces only once the order says it’s paid. Give the store the shopper’s address, so it sends them directly.">
      <div className="mt-6 grid gap-3">
        <FormMessage>{error}</FormMessage>
        {data && !data.open && <FormMessage tone="ok">Orders are switched off, so shoppers can’t ask for quotes or pay.</FormMessage>}
        {data?.testMode && <FormMessage tone="ok">Stripe is in test mode: payments here are pretend. Don’t buy anything.</FormMessage>}
        {problems.length > 0 && <FormMessage>{`Payment problem on ${problems.map((order) => order.reference).join(', ')}.`}</FormMessage>}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-x-6" role="group" aria-label="Show">
        {GROUPS.map(([label], index) => <button key={label} type="button" aria-pressed={group === index} onClick={() => setGroup(index)} className={`min-h-11 text-[11px] uppercase tracking-[.16em] underline-offset-[6px] ${group === index ? 'font-semibold underline' : 'text-neutral-500 hover:text-black'}`}>{label} ({inGroup(index).length})</button>)}
      </div>
      {!data ? !error && <p className="mt-8 text-center text-sm text-neutral-500" role="status">Loading…</p>
        : inGroup(group).length === 0 ? <p className="mt-8 text-center text-sm text-neutral-600">Nothing here.</p>
          : <div className="mt-6 grid gap-4">{inGroup(group).map((order) => <OwnerOrder key={order.id} summary={order} onChange={(updated) => { setData((current) => ({ ...current, orders: current.orders.map((item) => (item.id === updated.id ? updated : item)) })); setGroup(GROUPS.findIndex(([, statuses]) => statuses.includes(updated.status))) }} />)}</div>}
    </OwnerPage>
  )
}
