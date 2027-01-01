import { createHash } from 'node:crypto'
import express from 'express'
import cors from 'cors'
import compression from 'compression'
import { productsRouter } from './routes/products.js'
import { liveSearchRouter } from './routes/liveSearch.js'
import { fashionGuruRouter } from './routes/fashionGuru.js'
import { createAuthRouter } from './routes/auth.js'
import { accountRouter } from './routes/account.js'
import { createOrdersRouter, keepCheckingPayments, ownerOrdersRouter, stripeWebhook } from './routes/orders.js'
import { keepSending, mailingRouter, ownerEmailsRouter } from './routes/mailing.js'
import { consultationsRouter, ownerRouter, stylistRouter, stylistsRouter } from './routes/stylists.js'

const app = express()
const port = process.env.PORT || 3000
const listedOrigins = (process.env.CORS_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean)
// The private preview site may use the server too. This repository is public and that link is private, so only the
// SHA-256 of its address is kept here. Remove this when the preview site is removed.
const PREVIEW_SITE_SHA256 = '1666b1d17da255bc593f2b7abf3ca5782153937c27487d78bc6cbd4506e09379'
const allowedOrigins = {
  includes: (origin) => listedOrigins.includes(origin) || createHash('sha256').update(String(origin)).digest('hex') === PREVIEW_SITE_SHA256,
}

app.use(cors({
  origin(origin, callback) {
    // Allow tools with no Origin header (curl, health checks) and any
    // origin explicitly listed in CORS_ORIGINS.
    if (!origin || listedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true)
    callback(new Error(`Origin ${origin} is not allowed.`))
  },
  // The site sends the sign-in token in this header (no cookies).
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
}))

// Heroku sits behind a proxy; this makes req.ip the visitor's address, which the sign-in rate limit uses.
app.set('trust proxy', 1)

// The full catalog is several MB of JSON; gzip cuts it by roughly 90%.
app.use(compression())
// Stripe signs the exact bytes it sends, so its messages are read before any JSON parsing.
app.post('/api/stripe/webhook', ...stripeWebhook)
// Account routes set their own larger limit where needed (the Look Book), so skip the default parser there.
app.use((req, res, next) => (req.path === '/api/account/lookbook' ? next() : express.json()(req, res, next)))

app.get('/health', (req, res) => res.json({ ok: true }))
app.use('/api/products', productsRouter)
app.use('/api/search/live', liveSearchRouter)
app.use('/api/fashion-guru', fashionGuruRouter)
app.use('/api/auth', createAuthRouter({ allowedOrigins }))
app.use('/api/account', accountRouter)
app.use('/api/stylists', stylistsRouter)
app.use('/api/stylist', stylistRouter)
app.use('/api/consultations', consultationsRouter)
app.use('/api/orders', createOrdersRouter({ allowedOrigins }))
app.use('/api/mailing', mailingRouter)
app.use('/api/owner/orders', ownerOrdersRouter)
app.use('/api/owner/emails', ownerEmailsRouter)
app.use('/api/owner', ownerRouter)

// Unexpected errors: log them here, but never send details (or anything from the request) back.
app.use((error, req, res, next) => { // eslint-disable-line no-unused-vars
  if (error?.type === 'entity.too.large') return res.status(413).json({ error: 'That is too much to save at once.' })
  if (error?.type === 'entity.parse.failed') return res.status(400).json({ error: 'That request couldn’t be read.' })
  console.error(error)
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' })
})

app.listen(port, () => {
  console.log(`Fits Me Right API listening on port ${port}`)
  keepSending()
  keepCheckingPayments()
})
