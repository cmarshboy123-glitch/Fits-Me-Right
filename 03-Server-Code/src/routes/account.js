import { Router } from 'express'
import express from 'express'
import { prisma } from '../lib/prisma.js'
import { verifyPassword } from '../lib/passwords.js'
import { AppError } from '../lib/input.js'
import { mailing, orders } from '../lib/services.js'
import { requireUser } from '../middleware/requireUser.js'

export const accountRouter = Router()
accountRouter.use(requireUser)

const LISTS = ['looks', 'purchases', 'advice']
const MAX_RECORDS = 500

// The Look Book is the shopper's own notes. Only its shape is checked: three lists of records with string ids,
// plus the wishlist.
function cleanLookBook(body) {
  if (!body || typeof body !== 'object') return null
  const clean = {}
  for (const list of LISTS) {
    const value = body[list] ?? []
    if (!Array.isArray(value) || value.length > MAX_RECORDS) return null
    if (!value.every((record) => record && typeof record === 'object' && typeof record.id === 'string' && record.id.length <= 80)) return null
    clean[list] = value
  }
  // The wishlist is optional (copies saved before it was synced don't have it). Its items are short snapshots of
  // catalog listings, whose ids may be numbers or strings.
  if (body.wishlist !== undefined) {
    const value = body.wishlist
    if (!Array.isArray(value) || value.length > MAX_RECORDS) return null
    if (!value.every((item) => item && typeof item === 'object' && (typeof item.id === 'number' || (typeof item.id === 'string' && item.id.length <= 80)))) return null
    clean.wishlist = value
  }
  return clean
}

accountRouter.get('/lookbook', (req, res) => {
  res.json({ lookBook: req.user.lookBook || { looks: [], purchases: [], advice: [] }, updatedAt: req.user.lookBookUpdatedAt })
})

accountRouter.put('/lookbook', express.json({ limit: '1mb' }), async (req, res, next) => {
  try {
    const lookBook = cleanLookBook(req.body?.lookBook)
    if (!lookBook) return res.status(400).json({ error: 'That Look Book couldn’t be saved.' })
    const user = await prisma.user.update({ where: { id: req.user.id }, data: { lookBook, lookBookUpdatedAt: new Date() } })
    res.json({ ok: true, updatedAt: user.lookBookUpdatedAt })
  } catch (error) {
    next(error)
  }
})

// Deletes the account and everything stored with it (sessions, reset links, the Look Book copy, unpaid order requests
// and any place on the mailing list). Paid orders are kept without the account, as records of the sale.
accountRouter.delete('/', async (req, res, next) => {
  try {
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!(await verifyPassword(password, req.user.passwordHash))) return res.status(401).json({ error: 'Your password isn’t right.', field: 'password' })
    await orders.releaseUser(req.user.id)
    await mailing.forget(req.user.email)
    await prisma.user.delete({ where: { id: req.user.id } })
    res.json({ ok: true })
  } catch (error) {
    if (error instanceof AppError) return res.status(error.status).json({ error: error.message })
    next(error)
  }
})
