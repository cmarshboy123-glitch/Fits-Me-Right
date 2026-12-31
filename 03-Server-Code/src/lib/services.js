import { createClaude } from './claude.js'
import { createFashionGuru } from './fashionGuru.js'

// Connects optional services from Heroku's config vars. OFF unless switched on there: see this folder's README.
const env = process.env

// The Fashion Guru consult. Each answer costs a few cents, so a day is capped.
export const fashionGuru = createFashionGuru({
  ask: createClaude({ key: env.ANTHROPIC_API_KEY }),
  dailyLimit: /^\d+$/.test(env.GURU_DAILY_LIMIT || '') ? Number(env.GURU_DAILY_LIMIT) : 200,
})
export const fashionGuruOpen = () => env.FASHION_GURU_ENABLED === 'true' && Boolean(env.ANTHROPIC_API_KEY)
