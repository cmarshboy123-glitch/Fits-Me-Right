// Card payments through Stripe Checkout: the shopper types their card on Stripe's own page, never on our site, and
// no card details reach this server. Talks to Stripe's web API directly, so there is no extra package to install.
// STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are Heroku config vars only; never put them in this repo.
const API = 'https://api.stripe.com/v1'

// Stripe takes form fields with nested names: line_items[0][price_data][currency]=usd
export function formFields(value, prefix = '') {
  return Object.entries(value).flatMap(([key, item]) => {
    if (item === undefined || item === null) return []
    const name = prefix ? `${prefix}[${key}]` : key
    return typeof item === 'object' ? formFields(item, name) : [[name, String(item)]]
  })
}
const encode = (value) => formFields(value).map(([key, item]) => `${encodeURIComponent(key)}=${encodeURIComponent(item)}`).join('&')

export class StripeError extends Error {
  constructor(message, { status, code } = {}) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function createStripe({ key, request = (...args) => fetch(...args) }) {
  const call = async (method, path, { body, idempotencyKey } = {}) => {
    const response = await request(`${API}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        'Stripe-Version': '2024-06-20',
        ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: body ? encode(body) : undefined,
      signal: globalThis.AbortSignal?.timeout?.(15000),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new StripeError(`Stripe answered ${response.status}: ${data.error?.message || 'no details'}`, { status: response.status, code: data.error?.code })
    return data
  }
  return {
    testMode: /^(sk|rk)_test_/.test(key),
    createSession: (body, idempotencyKey) => call('POST', '/checkout/sessions', { body, idempotencyKey }),
    getSession: (id) => call('GET', `/checkout/sessions/${encodeURIComponent(id)}`),
    expireSession: (id) => call('POST', `/checkout/sessions/${encodeURIComponent(id)}/expire`),
  }
}

// Checks that a webhook message really came from Stripe: the header holds a time and a signature of
// "<time>.<exact body>". `hmac(secret, text)` returns lowercase hex; `same(a, b)` compares in constant time.
export function verifyWebhook({ body, header, secret, now, hmac, same, tolerance = 300 }) {
  const parts = String(header || '').split(',').map((part) => part.trim().split('='))
  const time = parts.find(([key]) => key === 't')?.[1]
  const signatures = parts.filter(([key]) => key === 'v1').map(([, value]) => value || '')
  if (!secret || !/^\d+$/.test(time || '') || !signatures.length) return false
  if (Math.abs(now / 1000 - Number(time)) > tolerance) return false
  const expected = hmac(secret, `${time}.${body}`)
  return signatures.some((signature) => signature.length === expected.length && same(signature, expected))
}
