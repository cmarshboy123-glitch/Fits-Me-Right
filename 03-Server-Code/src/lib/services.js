import { randomBytes } from 'node:crypto'
import { createBodyPicks } from './bodyPicks.js'
import { createClaude } from './claude.js'
import { createFashionGuru } from './fashionGuru.js'
import { emailConfigured, sendMail } from './mailer.js'
import { createMailing } from './mailing.js'
import { createOrders } from './orders.js'
import { ownerEmails } from './owner.js'
import { hashToken, newToken } from './passwords.js'
import { prisma } from './prisma.js'
import { createStripe } from './stripe.js'

// Connects the order and mailing rules to the real database, Stripe and email, from Heroku's config vars.
// All are OFF unless switched on there: see SELLING.md at the top of this repo, and AI picks in this folder's README.
const env = process.env
export const siteUrl = () => (env.APP_URL || 'https://fitsmeright.com').replace(/\/$/, '')
const apiUrl = () => (env.API_URL || '').replace(/\/$/, '')
const postalAddress = () => (env.MAIL_POSTAL_ADDRESS || '').trim()

const stripe = env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET ? createStripe({ key: env.STRIPE_SECRET_KEY }) : null

export const orders = createOrders({ db: prisma, stripe, mail: sendMail, owners: ownerEmails, siteUrl, random: randomBytes })
// Every part must be in place, so a shopper can never pay for an order nobody hears about.
export const ordersOpen = () => env.ORDERS_ENABLED === 'true' && Boolean(stripe) && emailConfigured && ownerEmails().length > 0
export const paymentsInTestMode = Boolean(stripe?.testMode)

export const mailing = createMailing({
  db: prisma,
  mail: sendMail,
  postalAddress,
  siteUrl,
  apiUrl,
  newToken,
  hashToken,
  // Stays under Google Workspace's daily sending limit, with room left for order and password emails.
  dailyLimit: /^\d+$/.test(env.MAIL_DAILY_LIMIT || '') ? Number(env.MAIL_DAILY_LIMIT) : 400,
  pause: () => new Promise((resolve) => { setTimeout(resolve, 1000) }),
})
export const mailingOpen = () => env.MAILING_ENABLED === 'true' && emailConfigured && Boolean(postalAddress()) && /^https:\/\//.test(apiUrl())

// AI picks on the "Shop by body type" page. Each new question costs a few cents, so a day is capped.
export const bodyPicks = createBodyPicks({
  ask: createClaude({ key: env.ANTHROPIC_API_KEY }),
  dailyLimit: /^\d+$/.test(env.AI_DAILY_LIMIT || '') ? Number(env.AI_DAILY_LIMIT) : 200,
})
export const bodyPicksOpen = () => env.AI_PICKS_ENABLED === 'true' && Boolean(env.ANTHROPIC_API_KEY)

// The Fashion Guru consult. Each answer costs a few cents, so a day is capped here too, separately.
export const fashionGuru = createFashionGuru({
  ask: createClaude({ key: env.ANTHROPIC_API_KEY }),
  dailyLimit: /^\d+$/.test(env.GURU_DAILY_LIMIT || '') ? Number(env.GURU_DAILY_LIMIT) : 200,
})
export const fashionGuruOpen = () => env.FASHION_GURU_ENABLED === 'true' && Boolean(env.ANTHROPIC_API_KEY)
