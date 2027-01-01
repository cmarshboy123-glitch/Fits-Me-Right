// Small checks shared by the order and mailing-list code. An AppError's message is safe to show to the visitor.
export class AppError extends Error {
  constructor(status, message, field) {
    super(message)
    this.status = status
    this.field = field
  }
}
export const invalid = (message, field) => new AppError(400, message, field)
export const conflict = (message) => new AppError(409, message)
export const missing = (message) => new AppError(404, message)

export function text(value, { max, field, label, required = false }) {
  const clean = typeof value === 'string' ? value.toWellFormed().replace(/\r\n/g, '\n').trim() : ''
  if (required && !clean) throw invalid(`Please fill in ${label}.`, field)
  if (clean.length > max) throw invalid(`${label[0].toUpperCase()}${label.slice(1)} can be at most ${max} characters.`, field)
  return clean
}
// One line only: used for names, addresses and anything that ends up in an email subject.
export const line = (value, options) => text(typeof value === 'string' ? value.replace(/\s+/g, ' ') : value, options)

export function httpsUrl(value, { field, label, required = false }) {
  const clean = line(value, { max: 600, field, label, required })
  if (!clean) return null
  let url = null
  try { url = new URL(clean) } catch { /* handled below */ }
  if (!url || url.protocol !== 'https:' || !url.hostname.includes('.') || url.username) throw invalid(`${label[0].toUpperCase()}${label.slice(1)} must be a full https:// address.`, field)
  return url.toString()
}

// Whole cents only, never fractions, so totals always add up exactly.
export function cents(value, { field, label, min = 0, max = 5000000 }) {
  if (!Number.isInteger(value) || value < min || value > max) throw invalid(`Check ${label}.`, field)
  return value
}

const EMAIL_PATTERN = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/
export function email(value) {
  const clean = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (!clean || clean.length > 254 || !EMAIL_PATTERN.test(clean)) throw invalid('Enter a valid email address.', 'email')
  return clean
}

export const idOf = (value) => (/^\d{1,9}$/.test(String(value)) ? Number(value) : -1)
export const dollars = (amount) => `$${(amount / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

// Sends an AppError as an answer; anything else goes to the server's error handler.
export const answer = (handler) => async (req, res, next) => {
  try {
    await handler(req, res)
  } catch (error) {
    if (error instanceof AppError) return res.status(error.status).json({ error: error.message, field: error.field })
    next(error)
  }
}
