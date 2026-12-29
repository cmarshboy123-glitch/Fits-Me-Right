import { Router } from 'express'
import { answer } from '../lib/input.js'
import { bodyPicks, bodyPicksOpen } from '../lib/services.js'
import { rateLimit } from '../middleware/rateLimit.js'

// Public: /api/body-picks. No account, name or email is asked for, sent to the AI or stored.
export const bodyPicksRouter = Router()
bodyPicksRouter.post(
  '/',
  (req, res, next) => (bodyPicksOpen() ? next() : res.status(503).json({ error: 'AI picks aren’t switched on right now.' })),
  rateLimit({ windowMs: 15 * 60 * 1000, max: 30 }),
  answer(async (req, res) => res.json({ picks: await bodyPicks(req.body) })),
)
