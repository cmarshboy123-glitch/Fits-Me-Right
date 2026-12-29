import { cents, conflict, dollars, httpsUrl, invalid, line, missing, text } from './input.js'

// Orders: the shopper asks us to buy pieces for them, the owner checks each store and sends a quote, the shopper
// pays the quote by card, the owner buys the pieces, and EACH STORE SENDS ITS OWN PIECES STRAIGHT TO THE SHOPPER.
// Fits Me Right never holds or ships anything.
//
//   requested -> quoted -> paid -> placed (bought at the stores) -> sent (on its way from the stores) -> completed
//   requested/quoted can also end as cancelled (shopper) or declined (owner); a full refund ends as refunded.
//
// Every price is typed in by the owner in the quote and kept in whole cents on the server. Nothing the shopper's
// browser sends is ever used as a price to charge.
// Everything this needs (database, Stripe, email, clock) is passed in, so test/run.mjs can check the rules alone.

export const OPEN = ['requested', 'quoted']
export const IN_PROGRESS = ['paid', 'placed', 'sent']
const MAX_ITEMS = 20
const MAX_OPEN = 5
const DAY = 864e5
export const QUOTE_DAYS = 3

export function cleanItems(value) {
  if (!Array.isArray(value) || !value.length) throw invalid('Choose at least one piece.', 'items')
  if (value.length > MAX_ITEMS) throw invalid(`One request can hold up to ${MAX_ITEMS} pieces.`, 'items')
  return value.map((item) => {
    const name = line(item?.name, { max: 200, field: 'items', label: 'the name of each piece', required: true })
    const qty = Number(item.qty)
    if (!Number.isInteger(qty) || qty < 1 || qty > 5) throw invalid(`Choose between 1 and 5 of ${name}.`, 'items')
    return {
      name,
      qty,
      productUrl: httpsUrl(item.productUrl, { field: 'items', label: 'the store link', required: true }),
      size: line(item.size, { max: 60, field: 'items', label: `the size for ${name}`, required: true }),
      vendor: line(item.vendor, { max: 80, field: 'items', label: 'the store', required: true }),
      brand: line(item.brand, { max: 80, field: 'items', label: 'the brand' }) || null,
      color: line(item.color, { max: 60, field: 'items', label: 'the color' }) || null,
      imageUrl: typeof item.imageUrl === 'string' && /^https:\/\//i.test(item.imageUrl) && item.imageUrl.length <= 600 ? item.imageUrl : null,
      // What the listing said, for reference only. It is never charged.
      listedPrice: typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0 ? item.price : null,
      currency: typeof item.currency === 'string' && /^[A-Z]{3}$/.test(item.currency) ? item.currency : 'USD',
    }
  })
}

const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ')
export function cleanAddress(value) {
  const state = line(value?.state, { max: 2, field: 'state', label: 'the state (two letters)', required: true }).toUpperCase()
  if (!STATES.includes(state)) throw invalid('Use the two-letter state, like CA.', 'state')
  const zip = line(value.zip, { max: 10, field: 'zip', label: 'the ZIP code', required: true })
  if (!/^\d{5}(-\d{4})?$/.test(zip)) throw invalid('That ZIP code doesn’t look right.', 'zip')
  return {
    name: line(value.name, { max: 80, field: 'name', label: 'your full name', required: true }),
    line1: line(value.line1, { max: 120, field: 'line1', label: 'the street address', required: true }),
    line2: line(value.line2, { max: 120, field: 'line2', label: 'the apartment or unit' }) || null,
    city: line(value.city, { max: 80, field: 'city', label: 'the city', required: true }),
    state,
    zip,
    country: 'US',
    phone: line(value.phone, { max: 30, field: 'phone', label: 'the phone number' }) || null,
  }
}

// The owner's quote: a price for each piece (or null when it isn't available), then the other costs.
export function cleanQuote(value, items) {
  const prices = value?.prices
  if (!Array.isArray(prices) || prices.length !== items.length) throw invalid('Give a price for each piece, or mark it unavailable.', 'prices')
  const clean = prices.map((price, index) => (price === null ? null : cents(price, { field: 'prices', label: `the price of ${items[index].name}`, min: 1 })))
  if (clean.every((price) => price === null)) throw invalid('Every piece is marked unavailable. Decline the request instead.', 'prices')
  const quote = {
    prices: clean,
    deliveryCents: cents(value.deliveryCents, { field: 'deliveryCents', label: 'the stores’ delivery charges' }),
    taxCents: cents(value.taxCents, { field: 'taxCents', label: 'the sales tax' }),
    feeCents: cents(value.feeCents, { field: 'feeCents', label: 'our service fee' }),
    arrival: line(value.arrival, { max: 200, field: 'arrival', label: 'when the stores expect it to arrive', required: true }),
    returns: text(value.returns, { max: 1500, field: 'returns', label: 'how returns and refunds work for this order', required: true }),
    note: text(value.note, { max: 1500, field: 'note', label: 'the note' }) || null,
  }
  return { quote, totalCents: quoteTotal(quote, items) }
}
export const quoteTotal = (quote, items) => items.reduce((sum, item, index) => sum + (quote.prices[index] ?? 0) * item.qty, quote.deliveryCents + quote.taxCents + quote.feeCents)

// What Stripe shows on its payment page: the same lines as the quote, so the total can only be the quote's total.
export function checkoutLines(quote, items) {
  const row = (name, amount, quantity = 1) => ({ quantity, price_data: { currency: 'usd', unit_amount: amount, product_data: { name: [...name].slice(0, 240).join('') } } })
  return [
    ...items.flatMap((item, index) => (quote.prices[index] === null ? [] : [row(`${item.name} (${item.vendor}, ${item.size})`, quote.prices[index], item.qty)])),
    ...(quote.deliveryCents ? [row('Delivery charged by the stores', quote.deliveryCents)] : []),
    ...(quote.taxCents ? [row('Sales tax', quote.taxCents)] : []),
    ...(quote.feeCents ? [row('Fits Me Right service fee', quote.feeCents)] : []),
  ]
}

// Stripe marks pages opened with test keys in their id. A test order must never be taken for a real one.
export const isTestOrder = (order) => /^cs_test_/.test(order.stripeSessionId || '')

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const newReference = (random) => `FMR-${[...random(8)].map((byte) => LETTERS[byte % LETTERS.length]).join('')}`

export function createOrders({ db, stripe, mail, owners, siteUrl, random, now = () => new Date() }) {
  // Emails are a courtesy: a failure to send never undoes what happened.
  const notify = (message) => Promise.resolve().then(() => mail(message)).catch((error) => console.error('Order email not sent:', error.message))
  const tellOwners = (subject, body) => { const to = owners(); return to.length ? notify({ to: to.join(', '), subject, text: body }) : null }
  const tellShopper = (order, subject, body) => notify({ to: order.email, subject: `${subject} (${order.reference})`, text: `${body}\n\nSee your order: ${siteUrl()}/orders/${order.id}\n\nQuestions? Just reply to this email.` })
  const log = (orderId, by, what) => db.orderEvent.create({ data: { orderId, by, what, createdAt: now() } })
  const find = (id) => db.order.findUnique({ where: { id } })
  const load = async (id, userId) => {
    const order = await find(id)
    if (!order || (userId !== undefined && order.userId !== userId)) throw missing('That order isn’t here.')
    return order
  }
  // Changes an order only if it is still exactly as we read it, so two people (or a payment) can't collide.
  const change = async (order, data) => {
    const { count } = await db.order.updateMany({ where: { id: order.id, status: order.status, quoteVersion: order.quoteVersion, stripeSessionId: order.stripeSessionId }, data: { ...data, updatedAt: now() } })
    if (!count) throw conflict('This order has just changed. Refresh the page and look again.')
    return find(order.id)
  }
  const needStripe = () => { if (!stripe) throw conflict('Payments aren’t set up yet.') }

  // Makes sure an open payment page can no longer be used before a quote is changed or an order is ended.
  const closePayment = async (order) => {
    if (!order.stripeSessionId) return
    // After the switch from test to live keys, a leftover test page can't take real money and can't be looked up.
    if (isTestOrder(order) && !stripe?.testMode) return
    // A payment page never outlives its quote, so once that is over there is nothing left to close.
    const over = order.quoteExpiresAt <= now()
    if (!stripe && over) return
    needStripe()
    let session
    try {
      session = await stripe.getSession(order.stripeSessionId)
    } catch (error) {
      if (error.status !== 404) throw error
      if (over) return
      throw conflict('This order’s payment page was opened with different Stripe keys, so it can’t be changed until its quote runs out.')
    }
    if (session.status === 'open') {
      try {
        await stripe.expireSession(session.id)
        return
      } catch (error) {
        // It was paid or ran out in the moment between: look again below.
        const again = await stripe.getSession(session.id)
        if (again.status === 'expired') return
        if (again.status !== 'complete') throw error
        session = again
      }
    } else if (session.status === 'expired') return
    // Stripe's own message may never have reached us, so write the payment down now.
    await recordPayment(session)
    throw conflict('A payment for this order has just come in, so it can’t be changed. Refresh the page.')
  }

  // Records a finished Stripe payment. Safe to call any number of times for the same payment.
  const recordPayment = async (session) => {
    if (session?.payment_status !== 'paid' || !session.payment_intent) return null
    const id = Number(session.metadata?.orderId)
    const order = Number.isInteger(id) ? await find(id) : null
    if (!order || order.reference !== session.client_reference_id) return null
    const payment = String(session.payment_intent)
    if (order.stripePaymentId === payment) return order
    const { count } = (session.currency || 'usd') !== 'usd' ? { count: 0 } : await db.order.updateMany({
      where: { id: order.id, status: 'quoted', stripePaymentId: null, quoteVersion: Number(session.metadata.quoteVersion), totalCents: session.amount_total, stripeSessionId: session.id },
      data: { status: 'paid', stripePaymentId: payment, paidCents: session.amount_total, paidAt: now(), updatedAt: now() },
    })
    const fresh = await find(order.id)
    if (count) {
      // The payment is saved: a problem writing its history line must not stop the emails below.
      await log(order.id, 'shopper', `Paid ${dollars(session.amount_total)} by card.`).catch((error) => console.error('Order history not saved:', error.message))
      tellShopper(fresh, 'Payment received', `Thank you. We received your payment of ${dollars(session.amount_total)} and will now buy your pieces. Each store sends its own pieces straight to you; we’ll email you when they’re bought and when they’re on their way.`)
      tellOwners(`Paid: ${fresh.reference}, ${dollars(session.amount_total)}`, `${fresh.reference} has been paid. Buy the pieces at each store, for delivery to the shopper’s address.\n\n${siteUrl()}/owner/orders`)
      return fresh
    }
    // Paid twice, or paid something that no longer matches: never guess, flag it for the owner.
    if (fresh.stripePaymentId !== payment && !(fresh.attention || '').includes(payment)) {
      const problem = `A card payment of ${dollars(session.amount_total)} (${payment}) doesn’t match this order. Look it up in Stripe and refund it if it shouldn’t have been taken.`
      await db.order.update({ where: { id: order.id }, data: { attention: [fresh.attention, problem].filter(Boolean).join('\n') } })
      await log(order.id, 'system', problem)
      tellOwners(`Needs attention: ${fresh.reference}`, `${problem}\n\n${siteUrl()}/owner/orders`)
    }
    return fresh
  }

  // Asks Stripe about a quoted order's payment page, in case its own message was slow or lost.
  const look = async (order) => {
    if (order.status !== 'quoted' || !order.stripeSessionId || !stripe || (isTestOrder(order) && !stripe.testMode)) return order
    return (await recordPayment(await stripe.getSession(order.stripeSessionId))) || find(order.id)
  }

  const recordRefund = async (charge) => {
    const order = charge?.payment_intent ? await db.order.findUnique({ where: { stripePaymentId: String(charge.payment_intent) } }) : null
    const refunded = charge?.amount_refunded
    if (!order || !Number.isInteger(refunded) || refunded <= order.refundedCents) return
    const full = refunded >= order.paidCents
    const { count } = await db.order.updateMany({ where: { id: order.id, refundedCents: { lt: refunded } }, data: { refundedCents: refunded, ...(full ? { status: 'refunded' } : {}), updatedAt: now() } })
    if (!count) return
    await log(order.id, 'owner', `Refunded ${dollars(refunded - order.refundedCents)}.`)
    tellShopper(order, 'Your refund', `We refunded ${dollars(refunded - order.refundedCents)} to the card you paid with. Your bank decides how quickly it appears.`)
  }

  const recordDispute = async (dispute) => {
    const order = dispute?.payment_intent ? await db.order.findUnique({ where: { stripePaymentId: String(dispute.payment_intent) } }) : null
    if (!order || (order.attention || '').includes(dispute.id)) return
    const problem = `The shopper’s bank opened a dispute (${dispute.id}). Answer it in Stripe before its deadline.`
    await db.order.update({ where: { id: order.id }, data: { attention: [order.attention, problem].filter(Boolean).join('\n') } })
    await log(order.id, 'system', problem)
    tellOwners(`Payment dispute: ${order.reference}`, `${problem}\n\n${siteUrl()}/owner/orders`)
  }

  return {
    // ---- shopper ----
    async create(user, body) {
      if (body?.agree !== true) throw invalid('Please read and accept the terms for orders.', 'agree')
      const data = {
        items: cleanItems(body.items),
        address: cleanAddress(body.address),
        shopperNote: text(body.note, { max: 1000, field: 'note', label: 'your note' }) || null,
      }
      const open = await db.order.count({ where: { userId: user.id, status: { in: OPEN } } })
      if (open >= MAX_OPEN) throw conflict(`You can have up to ${MAX_OPEN} open requests at a time. Pay or cancel one first.`)
      const save = (tries) => db.order.create({ data: { ...data, reference: newReference(random), userId: user.id, email: user.email, status: 'requested', createdAt: now(), updatedAt: now() } })
        .catch((error) => { if (error.code === 'P2002' && tries > 0) return save(tries - 1); throw error }) // that reference is taken: draw another
      const order = await save(3)
      await log(order.id, 'shopper', 'Asked for a quote.')
      tellShopper(order, 'We have your request', 'Thank you. We’ll check each piece with its store and email you a quote with the full price. You haven’t paid anything, and nothing is bought until you accept the quote and pay.')
      tellOwners(`New order request: ${order.reference}`, `Someone asked you to buy ${order.items.length} ${order.items.length === 1 ? 'piece' : 'pieces'}. Check the stores and send a quote.\n\n${siteUrl()}/owner/orders`)
      return order
    },
    list: (userId) => db.order.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 200 }),
    // Opening an order also looks for a payment we haven't heard about. If Stripe can't be reached, show what we have.
    async get(id, userId) {
      const order = await load(id, userId)
      return look(order).catch((error) => { console.error('Payment not checked:', error.message); return order })
    },
    // Run at start-up and every hour: finds payments nobody told us about and, while orders are switched off, closes
    // payment pages that are still open.
    async sweep(open) {
      for (const order of await db.order.findMany({ where: { status: 'quoted', quoteExpiresAt: { gt: new Date(now().getTime() - 2 * DAY) } } })) {
        try {
          const current = await look(order)
          if (!open && current.status === 'quoted') await closePayment(current)
        } catch (error) {
          console.error(`Payment not checked on ${order.reference}:`, error.message)
        }
      }
    },
    events: (orderId) => db.orderEvent.findMany({ where: { orderId }, orderBy: { createdAt: 'asc' } }),

    // Opens Stripe's payment page for the quote the shopper is looking at.
    async pay(id, userId, version, site = siteUrl()) {
      needStripe()
      const order = await load(id, userId)
      if (order.status !== 'quoted') throw conflict(order.paidAt ? 'This order is already paid.' : 'There’s no quote to pay on this order.')
      if (order.quoteVersion !== version) throw conflict('Your quote has been updated. Refresh the page to see the new one.')
      if (order.quoteExpiresAt <= now()) throw conflict('This quote has run out, because store prices change. Ask us to refresh it.')
      const left = order.quoteExpiresAt - now()
      if (order.stripeSessionId && !(isTestOrder(order) && !stripe.testMode)) {
        const session = await stripe.getSession(order.stripeSessionId)
        if (session.status === 'open') return { url: session.url }
        if (session.status === 'complete') {
          await recordPayment(session)
          throw conflict('This order is already paid. Refresh the page.')
        }
      }
      // Stripe's page normally lasts 24 hours and at least 30 minutes; it must close when the quote does.
      if (left < 31 * 6e4) throw conflict('This quote is about to run out. Ask us to refresh it.')
      const expiresAt = left < DAY ? Math.floor(order.quoteExpiresAt / 1000) : undefined
      // The key makes a double tap open one payment page, not two.
      const session = await stripe.createSession({
        mode: 'payment',
        payment_method_types: ['card'],
        client_reference_id: order.reference,
        customer_email: order.email,
        line_items: checkoutLines(order.quote, order.items),
        metadata: { orderId: order.id, quoteVersion: order.quoteVersion },
        payment_intent_data: { description: `Fits Me Right order ${order.reference}`, metadata: { orderId: order.id } },
        success_url: `${site}/orders/${order.id}?paid=1`,
        cancel_url: `${site}/orders/${order.id}`,
        expires_at: expiresAt,
      }, `fmr-${order.reference}-${order.quoteVersion}-${order.stripeSessionId || 'first'}-${expiresAt || 'day'}-${site}`).catch((error) => {
        if (error.status === 409) throw conflict('Your payment page is already opening. Try again in a moment.')
        throw error
      })
      if (session.amount_total !== order.totalCents) {
        await stripe.expireSession(session.id).catch(() => {})
        throw new Error(`Stripe total ${session.amount_total} does not match quote total ${order.totalCents} on ${order.reference}`)
      }
      try {
        await change(order, { stripeSessionId: session.id })
      } catch (error) {
        const fresh = await find(order.id)
        // The other half of a double tap already saved this same page.
        if (fresh.stripeSessionId !== session.id) {
          await stripe.expireSession(session.id).catch(() => {})
          throw error
        }
      }
      return { url: session.url }
    },
    // After paying, the shopper's page asks us to look, in case Stripe's own message is slow or lost.
    check: async (id, userId) => look(await load(id, userId)),
    async cancel(id, userId) {
      const order = await load(id, userId)
      if (!OPEN.includes(order.status)) throw conflict('This order can’t be cancelled here any more. Email us and we’ll do what we can.')
      await closePayment(order)
      const updated = await change(order, { status: 'cancelled', endedAt: now() })
      await log(id, 'shopper', 'Cancelled.')
      tellOwners(`Cancelled: ${order.reference}`, `The shopper cancelled ${order.reference} before paying. Don’t buy anything for it.`)
      return updated
    },
    // Before an account is deleted: end unpaid requests. Paid orders stay as business records, without the account.
    async releaseUser(userId) {
      for (const order of await db.order.findMany({ where: { userId, status: { in: OPEN } } })) {
        await closePayment(order)
        await change(order, { status: 'cancelled', endedAt: now() })
        await log(order.id, 'shopper', 'Cancelled because the account was deleted.')
      }
      // Requests that were never paid aren't business records, so they go with the account.
      await db.order.deleteMany({ where: { userId, stripePaymentId: null, attention: null } })
    },

    // ---- owner ----
    ownerList: () => db.order.findMany({ orderBy: { updatedAt: 'desc' }, take: 500 }),
    async quote(id, body) {
      const order = await load(id)
      if (!OPEN.includes(order.status)) throw conflict('Only a request that hasn’t been paid can be quoted.')
      const { quote, totalCents } = cleanQuote(body, order.items)
      if (totalCents < 50) throw invalid('The total is below the smallest card payment (50 cents).', 'prices')
      if (totalCents > 99999999) throw invalid('The total is too large for one card payment.', 'prices')
      await closePayment(order)
      const updated = await change(order, { status: 'quoted', quote, totalCents, quoteVersion: order.quoteVersion + 1, quotedAt: now(), quoteExpiresAt: new Date(now().getTime() + QUOTE_DAYS * DAY), stripeSessionId: null })
      await log(id, 'owner', `${order.status === 'quoted' ? 'Updated the quote' : 'Sent a quote'}: ${dollars(totalCents)}.`)
      tellShopper(updated, 'Your quote is ready', `We checked your pieces with the stores. The full price is ${dollars(totalCents)}, good for ${QUOTE_DAYS} days.\n\nOpen your order to see what it includes, how returns work, and to pay by card if you’re happy with it. If not, you can cancel there and owe nothing.`)
      return updated
    },
    async decline(id, body) {
      const order = await load(id)
      if (!OPEN.includes(order.status)) throw conflict('This order can’t be declined any more. Refund it in Stripe instead.')
      const reason = text(body?.reason, { max: 1000, field: 'reason', label: 'the reason', required: true })
      await closePayment(order)
      const updated = await change(order, { status: 'declined', endedAt: now(), ownerMessage: reason })
      await log(id, 'owner', 'Declined.')
      tellShopper(updated, 'About your request', `We can’t buy these pieces for you this time:\n\n${reason}\n\nYou haven’t been charged. You can still buy from each store yourself using the links in your order.`)
      return updated
    },
    async placed(id, body) {
      const order = await load(id)
      if (order.status !== 'paid') throw conflict('Only a paid order can be marked as bought.')
      const updated = await change(order, { status: 'placed', ownerMessage: text(body?.message, { max: 1000, field: 'message', label: 'the message' }) || null })
      await log(id, 'owner', 'Bought the pieces at the stores.')
      tellShopper(updated, 'Your pieces are bought', `We’ve bought your pieces. Each store will send its own to your address.${updated.ownerMessage ? `\n\n${updated.ownerMessage}` : ''}`)
      return updated
    },
    async sent(id, body) {
      const order = await load(id)
      if (!['placed', 'sent'].includes(order.status)) throw conflict('Mark the pieces as bought first.')
      if (!Array.isArray(body?.tracking) || !body.tracking.length || body.tracking.length > 20) throw invalid('Add at least one store’s tracking.', 'tracking')
      const tracking = body.tracking.map((entry) => {
        const clean = {
          store: line(entry?.store, { max: 80, field: 'tracking', label: 'the store', required: true }),
          number: line(entry?.number, { max: 80, field: 'tracking', label: 'the tracking number' }) || null,
          url: httpsUrl(entry?.url, { field: 'tracking', label: 'the tracking link' }),
        }
        if (!clean.number && !clean.url) throw invalid(`Add a tracking number or link for ${clean.store}.`, 'tracking')
        return clean
      })
      const updated = await change(order, { status: 'sent', tracking })
      await log(id, 'owner', order.status === 'sent' ? 'Updated the tracking.' : 'The stores sent the pieces.')
      tellShopper(updated, 'On its way', `The stores have sent your pieces:\n\n${tracking.map((entry) => `${entry.store}: ${[entry.number, entry.url].filter(Boolean).join(' ')}`).join('\n')}`)
      return updated
    },
    async complete(id) {
      const order = await load(id)
      if (order.status !== 'sent') throw conflict('Only an order that is on its way can be completed.')
      const updated = await change(order, { status: 'completed', endedAt: now() })
      await log(id, 'owner', 'Marked as delivered.')
      return updated
    },
    async clearAttention(id) {
      await load(id)
      await db.order.update({ where: { id }, data: { attention: null } })
      await log(id, 'owner', 'Marked the payment problem as dealt with.')
      return find(id)
    },

    // ---- Stripe ----
    async webhook(event) {
      const object = event?.data?.object
      if (event?.type === 'checkout.session.completed' || event?.type === 'checkout.session.async_payment_succeeded') await recordPayment(object)
      else if (event?.type === 'charge.refunded') await recordRefund(object)
      else if (event?.type === 'charge.dispute.created') await recordDispute(object)
    },
  }
}
