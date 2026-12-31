import { Router } from 'express'
import { answer } from '../lib/input.js'
import { fashionGuru, fashionGuruOpen } from '../lib/services.js'
import { rateLimit } from '../middleware/rateLimit.js'

// Public: /api/fashion-guru. No account, name or email is asked for, and nothing said is stored on this server.
export const fashionGuruRouter = Router()
fashionGuruRouter.post(
  '/',
  (req, res, next) => (fashionGuruOpen() ? next() : res.status(503).json({ error: 'The Fashion Guru isn’t open right now.' })),
  rateLimit({ windowMs: 15 * 60 * 1000, max: 30 }),
  answer(async (req, res) => res.json(await fashionGuru(req.body))),
)
