import { prisma } from '../lib/prisma.js'
import { hashToken } from '../lib/passwords.js'

// Reads the sign-in token from "Authorization: Bearer <token>" and loads the account. The site keeps the
// token in the browser's localStorage and sends it only to this API (no cookies).
export async function requireUser(req, res, next) {
  const match = /^Bearer (.+)$/.exec(req.header('authorization') || '')
  if (!match) return res.status(401).json({ error: 'Please sign in.' })
  try {
    const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(match[1]) }, include: { user: true } })
    if (!session || session.expiresAt <= new Date()) {
      if (session) await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
      return res.status(401).json({ error: 'Your sign-in has expired. Please sign in again.' })
    }
    req.user = session.user
    req.session = session
    next()
  } catch (error) {
    next(error)
  }
}
