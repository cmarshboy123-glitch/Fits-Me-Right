// A small in-memory rate limit for the account routes (sign in, sign up, reset), so passwords can't be
// guessed quickly and reset emails can't be used to flood someone's inbox. One web dyno, so memory is enough;
// with several dynos each keeps its own count, which still caps the rate.
export function rateLimit({ windowMs, max, key = (req) => req.ip }) {
  const hits = new Map()
  setInterval(() => {
    const now = Date.now()
    for (const [id, entry] of hits) if (entry.resetAt <= now) hits.delete(id)
  }, windowMs).unref()

  return (req, res, next) => {
    const id = key(req)
    const now = Date.now()
    const entry = hits.get(id)
    if (!entry || entry.resetAt <= now) {
      hits.set(id, { count: 1, resetAt: now + windowMs })
      return next()
    }
    entry.count += 1
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)))
      return res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' })
    }
    next()
  }
}
