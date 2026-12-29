import { ExternalLink } from 'lucide-react'
import { formatPrice } from '../../utils/currency'
import { safeLink } from '../lookbook/shared'
import { photoProps } from '../../utils/photos'

export const money = (cents) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const dayOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)) : '')
export const timeOf = (iso) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)) : '')
export const storeLink = 'inline-flex min-h-10 items-center gap-1.5 text-[10px] uppercase tracking-[.14em] text-neutral-700 underline decoration-neutral-300 underline-offset-[5px] hover:text-black'

// The pieces in an order. `prices` are the quote's (null means the store didn't have it); without a quote the listing's
// price is shown as what it is: a listed price, not what will be charged.
export function OrderItems({ items, prices }) {
  return (
    <ul>
      {items.map((item, index) => {
        const quoted = prices?.[index]
        return (
          <li key={`${item.productUrl}-${index}`} className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 border-t border-neutral-200 py-4">
            <div className="aspect-[3/4] bg-[#F3F2EF]">{item.imageUrl && <img {...photoProps(item.imageUrl, '120px')} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-1.5 mix-blend-multiply" />}</div>
            <div className="min-w-0 text-[13px] leading-5">
              <p className="truncate text-[10px] uppercase tracking-[.16em] text-neutral-500">{item.vendor}</p>
              <p className="text-[14px]">{item.name}</p>
              <p className="text-neutral-600">Size {item.size}{item.color ? ` · ${item.color}` : ''} · Qty {item.qty}</p>
              {prices
                ? quoted === null
                  ? <p className="font-medium text-red-800">Not available, so not charged</p>
                  : <p>{money(quoted)}{item.qty > 1 ? ` × ${item.qty} = ${money(quoted * item.qty)}` : ''}</p>
                : item.listedPrice !== null && <p className="text-neutral-600">{formatPrice({ price: item.listedPrice, currency: item.currency })} <span className="text-[10px] uppercase tracking-wide text-neutral-500">· listed price</span></p>}
              <a href={safeLink(item.productUrl) || undefined} target="_blank" rel="noopener noreferrer" className={storeLink}>View at {item.vendor} <ExternalLink size={11} /></a>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function QuoteTotals({ order }) {
  const { quote, items, totalCents } = order
  const pieces = items.reduce((sum, item, index) => sum + (quote.prices[index] ?? 0) * item.qty, 0)
  const rows = [['Pieces', pieces], ['Delivery charged by the stores', quote.deliveryCents], ['Sales tax', quote.taxCents], ['Our service fee', quote.feeCents]]
  return (
    <dl className="border-t border-neutral-300 pt-4 text-[13px]">
      {rows.map(([label, amount]) => <div key={label} className="flex justify-between gap-6 py-1"><dt className="text-neutral-600">{label}</dt><dd>{money(amount)}</dd></div>)}
      <div className="mt-2 flex justify-between gap-6 border-t border-neutral-200 pt-3 text-[15px] font-semibold"><dt>Total</dt><dd>{money(totalCents)}</dd></div>
    </dl>
  )
}

export const AddressLines = ({ address }) => (
  <address className="text-[13px] not-italic leading-5 text-neutral-700">
    {[address.name, address.line1, address.line2, `${address.city}, ${address.state} ${address.zip}`, address.phone].filter(Boolean).map((text) => <span key={text} className="block">{text}</span>)}
  </address>
)

export const Timeline = ({ events }) => (
  <ol className="text-[13px] leading-5 text-neutral-700">
    {events.map((event) => <li key={event.id} className="flex gap-4 border-t border-neutral-200 py-2"><span className="w-28 shrink-0 text-neutral-500">{timeOf(event.createdAt)}</span><span>{event.what}</span></li>)}
  </ol>
)
