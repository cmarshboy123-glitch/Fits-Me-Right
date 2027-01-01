import { createHmac, timingSafeEqual } from 'node:crypto'
import express, { Router } from 'express'
import { answer, AppError, idOf } from '../lib/input.js'
import { isTestOrder } from '../lib/orders.js'
import { requireOwner } from '../lib/owner.js'
import { orders, ordersOpen, paymentsInTestMode, siteUrl } from '../lib/services.js'
import { verifyWebhook } from '../lib/stripe.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { requireUser } from '../middleware/requireUser.js'

const requests = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, key: (req) => `order:${req.user?.id || req.ip}` })
const writes = rateLimit({ windowMs: 15 * 60 * 1000, max: 60, key: (req) => `order-write:${req.user?.id || req.ip}` })
const needOpen = (req, res, next) => (ordersOpen() ? next() : res.status(503).json({ error: 'We aren’t taking orders right now.' }))

// What the shopper sees. Payment problems and Stripe ids are left out.
const shopperView = (order, events) => ({
  id: order.id, reference: order.reference, status: order.status, items: order.items, address: order.address, note: order.shopperNote,
  quote: order.quote, quoteVersion: order.quoteVersion, totalCents: order.totalCents, quoteExpiresAt: order.quoteExpiresAt,
  paidCents: order.paidCents, paidAt: order.paidAt, refundedCents: order.refundedCents, tracking: order.tracking || [], message: order.ownerMessage,
  createdAt: order.createdAt, updatedAt: order.updatedAt,
  ...(events ? { events: events.filter((event) => event.by !== 'system').map(({ id, by, what, createdAt }) => ({ id, by, what, createdAt })) } : {}),
})
const ownerView = (order, events) => ({
  ...shopperView(order), email: order.email, attention: order.attention, paymentId: order.stripePaymentId, accountDeleted: order.userId === null, test: isTestOrder(order),
  ...(events ? { events } : {}),
})
const full = async (order) => shopperView(order, await orders.events(order.id))

// ---- shopper: /api/orders ----
export function createOrdersRouter({ allowedOrigins = [] } = {}) {
  const router = Router()
  router.get('/config', (req, res) => res.json({ open: ordersOpen(), testMode: paymentsInTestMode }))
  router.use(requireUser)
  router.get('/', answer(async (req, res) => res.json({ orders: (await orders.list(req.user.id)).map((order) => shopperView(order)) })))
  router.post('/', needOpen, requests, answer(async (req, res) => res.status(201).json({ order: await full(await orders.create(req.user, req.body)) })))
  router.get('/:id', answer(async (req, res) => res.json({ order: await full(await orders.get(idOf(req.params.id), req.user.id)) })))
  router.post('/:id/pay', needOpen, writes, answer(async (req, res) => {
    // Stripe sends the shopper back to the site they came from (the preview, when testing).
    const origin = req.header('origin')
    res.json(await orders.pay(idOf(req.params.id), req.user.id, req.body?.quoteVersion, origin && allowedOrigins.includes(origin) ? origin : siteUrl()))
  }))
  router.post('/:id/check', writes, answer(async (req, res) => res.json({ order: await full(await orders.check(idOf(req.params.id), req.user.id)) })))
  router.post('/:id/cancel', writes, answer(async (req, res) => res.json({ order: await full(await orders.cancel(idOf(req.params.id), req.user.id)) })))
  return router
}

// ---- owner: /api/owner/orders ----
export const ownerOrdersRouter = Router()
ownerOrdersRouter.use(requireUser, requireOwner)
ownerOrdersRouter.get('/', answer(async (req, res) => res.json({ orders: (await orders.ownerList()).map((order) => ownerView(order)), open: ordersOpen(), testMode: paymentsInTestMode })))
ownerOrdersRouter.get('/:id', answer(async (req, res) => {
  const order = await orders.get(idOf(req.params.id))
  res.json({ order: ownerView(order, await orders.events(order.id)) })
}))
const actions = { quote: orders.quote, decline: orders.decline, placed: orders.placed, sent: orders.sent, complete: orders.complete, 'clear-attention': orders.clearAttention }
ownerOrdersRouter.post('/:id/:action', answer(async (req, res) => {
  const action = Object.hasOwn(actions, req.params.action) ? actions[req.params.action] : null
  if (!action) throw new AppError(404, 'That isn’t something an order can do.')
  const order = await action(idOf(req.params.id), req.body)
  res.json({ order: ownerView(order, await orders.events(order.id)) })
}))

// Called once when the server starts, then every hour.
export function keepCheckingPayments() {
  const look = () => orders.sweep(ordersOpen()).catch((error) => console.error('Payments not checked:', error.message))
  look()
  setInterval(look, 60 * 60 * 1000).unref()
}

// ---- Stripe's messages: /api/stripe/webhook ----
// The signature covers the exact bytes, so this route reads the raw body (server.js skips the JSON parser for it).
export const stripeWebhook = [express.raw({ type: '*/*', limit: '1mb' }), async (req, res, next) => {
  try {
    const body = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : ''
    const real = verifyWebhook({
      body,
      header: req.header('stripe-signature'),
      secret: process.env.STRIPE_WEBHOOK_SECRET,
      now: Date.now(),
      hmac: (secret, value) => createHmac('sha256', secret).update(value).digest('hex'),
      same: (a, b) => timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8')),
    })
    if (!real) return res.status(400).json({ error: 'Not a message from Stripe.' })
    await orders.webhook(JSON.parse(body))
    res.json({ received: true })
  } catch (error) {
    // An error answer makes Stripe try again later.
    next(error)
  }
}]
