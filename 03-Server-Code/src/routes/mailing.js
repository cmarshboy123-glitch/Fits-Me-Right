import { Router } from 'express'
import { answer, idOf } from '../lib/input.js'
import { requireOwner } from '../lib/owner.js'
import { mailing, mailingOpen, siteUrl } from '../lib/services.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { requireUser } from '../middleware/requireUser.js'

const signups = rateLimit({ windowMs: 60 * 60 * 1000, max: 8 })
const links = rateLimit({ windowMs: 15 * 60 * 1000, max: 60 })
const needOpen = (req, res, next) => (mailingOpen() ? next() : res.status(503).json({ error: 'Our emails aren’t switched on right now.' }))

// ---- public: /api/mailing ----
export const mailingRouter = Router()
mailingRouter.get('/config', (req, res) => res.json({ open: mailingOpen() }))
mailingRouter.post('/subscribe', needOpen, signups, answer(async (req, res) => {
  await mailing.subscribe(req.body)
  res.json({ ok: true })
}))
mailingRouter.post('/confirm', links, answer(async (req, res) => {
  await mailing.confirm(req.body?.token)
  res.json({ ok: true })
}))
// Unsubscribing always works, even while the emails are switched off, and is never limited.
mailingRouter.post('/unsubscribe', answer(async (req, res) => {
  await mailing.unsubscribe(req.body?.token)
  res.json({ ok: true })
}))
// The Unsubscribe button that mail apps show themselves (List-Unsubscribe-Post).
mailingRouter.post('/unsubscribe/:token', answer(async (req, res) => {
  await mailing.unsubscribe(req.params.token)
  res.json({ ok: true })
}))

// Mail apps without that button open the same address as a page. That only shows our page with its own button, because
// programs that scan emails open links too.
mailingRouter.get('/unsubscribe/:token', (req, res) => res.redirect(302, `${siteUrl()}/email/unsubscribe#${encodeURIComponent(req.params.token)}`))

// ---- owner: /api/owner/emails ----
export const ownerEmailsRouter = Router()
ownerEmailsRouter.use(requireUser, requireOwner)
const start = (id) => mailing.work(id).catch((error) => console.error('Sending stopped:', error))
ownerEmailsRouter.get('/', answer(async (req, res) => res.json({ ...(await mailing.overview()), open: mailingOpen() })))
ownerEmailsRouter.post('/', answer(async (req, res) => res.status(201).json({ campaign: await mailing.create(req.body) })))
ownerEmailsRouter.put('/:id', answer(async (req, res) => res.json({ campaign: await mailing.edit(idOf(req.params.id), req.body) })))
ownerEmailsRouter.delete('/:id', answer(async (req, res) => {
  await mailing.remove(idOf(req.params.id))
  res.json({ ok: true })
}))
ownerEmailsRouter.post('/:id/test', answer(async (req, res) => {
  await mailing.test(idOf(req.params.id), req.user.email)
  res.json({ ok: true })
}))
ownerEmailsRouter.post('/:id/send', needOpen, answer(async (req, res) => {
  const campaign = await mailing.send(idOf(req.params.id), req.body?.expected)
  start(campaign.id)
  res.json({ campaign })
}))
ownerEmailsRouter.post('/:id/stop', answer(async (req, res) => res.json({ campaign: await mailing.stop(idOf(req.params.id)) })))

// Called once when the server starts: finish anything a restart interrupted, then look again every hour.
export function keepSending() {
  const look = () => { if (mailingOpen()) mailing.resume().catch((error) => console.error('Sending stopped:', error)) }
  look()
  setInterval(look, 60 * 60 * 1000).unref()
}
