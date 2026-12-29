import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { decoyVerify, hashPassword, hashToken, newToken, passwordProblem, verifyPassword } from '../lib/passwords.js'
import { emailConfigured, sendMail } from '../lib/mailer.js'
import { rateLimit } from '../middleware/rateLimit.js'
import { requireUser } from '../middleware/requireUser.js'
import { isOwner, ownerUnproven } from '../lib/owner.js'

const SESSION_DAYS = 30
const RESET_MINUTES = 60
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const normalEmail = (value) => (typeof value === 'string' ? value.trim().toLowerCase() : '')
const validEmail = (email) => email.length <= 254 && EMAIL_PATTERN.test(email)
const publicUser = (user) => ({ id: user.id, email: user.email, createdAt: user.createdAt, ...(isOwner(user) ? { owner: true } : {}), ...(ownerUnproven(user) ? { ownerUnproven: true } : {}) })

async function startSession(userId) {
  const token = newToken()
  await prisma.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5) } })
  return token
}

// Where reset links point: the site the request came from when it is on the allow-list (so the preview
// site's links open the preview), otherwise APP_URL.
function siteUrl(req, allowedOrigins) {
  const origin = req.header('origin')
  if (origin && allowedOrigins.includes(origin)) return origin
  return (process.env.APP_URL || 'https://fitsmeright.com').replace(/\/$/, '')
}

const attempts = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 })
const resetsPerEmail = rateLimit({ windowMs: 60 * 60 * 1000, max: 3, key: (req) => `reset:${normalEmail(req.body?.email)}` })

export function createAuthRouter({ allowedOrigins = [] } = {}) {
  const authRouter = Router()

  authRouter.post('/signup', attempts, async (req, res, next) => {
    try {
      const email = normalEmail(req.body?.email)
      const password = req.body?.password
      if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.', field: 'email' })
      const problem = passwordProblem(password, email)
      if (problem) return res.status(400).json({ error: problem, field: 'password' })
      if (await prisma.user.findUnique({ where: { email } })) {
        return res.status(409).json({ error: 'An account with this email already exists. Sign in, or reset your password if you’ve forgotten it.', field: 'email' })
      }
      const user = await prisma.user.create({ data: { email, passwordHash: await hashPassword(password) } })
      res.status(201).json({ token: await startSession(user.id), user: publicUser(user) })
    } catch (error) {
      if (error?.code === 'P2002') return res.status(409).json({ error: 'An account with this email already exists.', field: 'email' })
      next(error)
    }
  })

  authRouter.post('/signin', attempts, async (req, res, next) => {
    try {
      const email = normalEmail(req.body?.email)
      const password = typeof req.body?.password === 'string' ? req.body.password : ''
      const user = email ? await prisma.user.findUnique({ where: { email } }) : null
      const ok = user ? await verifyPassword(password, user.passwordHash) : await decoyVerify(password)
      if (!ok) return res.status(401).json({ error: 'That email and password don’t match an account.' })
      res.json({ token: await startSession(user.id), user: publicUser(user) })
    } catch (error) {
      next(error)
    }
  })

  authRouter.get('/me', requireUser, (req, res) => res.json({ user: publicUser(req.user) }))

  authRouter.post('/signout', requireUser, async (req, res, next) => {
    try {
      await prisma.session.delete({ where: { id: req.session.id } })
      res.json({ ok: true })
    } catch (error) {
      next(error)
    }
  })

  // Always answers the same way whether or not the email has an account, so it can't be used to find out
  // who has one. The link is valid for an hour and works once.
  authRouter.post('/forgot', attempts, resetsPerEmail, async (req, res, next) => {
    try {
      if (!emailConfigured && process.env.NODE_ENV === 'production') {
        return res.status(503).json({ error: 'Password reset by email isn’t switched on yet. Please contact us for help.' })
      }
      const email = normalEmail(req.body?.email)
      if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.', field: 'email' })
      const user = await prisma.user.findUnique({ where: { email } })
      if (user) {
        const token = newToken()
        await prisma.passwordReset.create({ data: { tokenHash: hashToken(token), userId: user.id, expiresAt: new Date(Date.now() + RESET_MINUTES * 60 * 1000) } })
        // The token is in the part after #, which browsers never send to a server, so it stays out of logs.
        const link = `${siteUrl(req, allowedOrigins)}/reset-password#token=${token}`
        await sendMail({
          to: user.email,
          subject: 'Reset your Fits Me Right password',
          text: `Someone (hopefully you) asked to reset the password for your Fits Me Right account.\n\nChoose a new password here (the link works once and expires in ${RESET_MINUTES} minutes):\n${link}\n\nIf you didn’t ask for this, you can ignore this email; your password hasn’t changed.`,
        })
      }
      res.json({ ok: true })
    } catch (error) {
      next(error)
    }
  })

  authRouter.post('/reset', attempts, async (req, res, next) => {
    try {
      const token = typeof req.body?.token === 'string' ? req.body.token : ''
      const reset = token ? await prisma.passwordReset.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } }) : null
      if (!reset || reset.usedAt || reset.expiresAt <= new Date()) {
        return res.status(400).json({ error: 'This reset link has expired or was already used. Ask for a new one.', field: 'token' })
      }
      const problem = passwordProblem(req.body?.password, reset.user.email)
      if (problem) return res.status(400).json({ error: problem, field: 'password' })
      const passwordHash = await hashPassword(req.body.password)
      // New password, every reset link used up, and every device signed out.
      // The link only went to their mailbox, so using it also proves the address is theirs.
      const [user] = await prisma.$transaction([
        prisma.user.update({ where: { id: reset.userId }, data: { passwordHash, emailVerifiedAt: new Date() } }),
        prisma.passwordReset.updateMany({ where: { userId: reset.userId, usedAt: null }, data: { usedAt: new Date() } }),
        prisma.session.deleteMany({ where: { userId: reset.userId } }),
      ])
      res.json({ token: await startSession(reset.userId), user: publicUser(user) })
    } catch (error) {
      next(error)
    }
  })

  authRouter.post('/change-password', requireUser, attempts, async (req, res, next) => {
    try {
      const current = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : ''
      if (!(await verifyPassword(current, req.user.passwordHash))) return res.status(401).json({ error: 'Your current password isn’t right.', field: 'currentPassword' })
      const problem = passwordProblem(req.body?.newPassword, req.user.email)
      if (problem) return res.status(400).json({ error: problem, field: 'newPassword' })
      const passwordHash = await hashPassword(req.body.newPassword)
      // Keeps this device signed in and signs out every other one.
      await prisma.$transaction([
        prisma.user.update({ where: { id: req.user.id }, data: { passwordHash } }),
        prisma.session.deleteMany({ where: { userId: req.user.id, NOT: { id: req.session.id } } }),
      ])
      res.json({ ok: true })
    } catch (error) {
      next(error)
    }
  })

  return authRouter
}
