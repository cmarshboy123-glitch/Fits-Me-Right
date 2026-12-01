import { API_URL } from './catalogService'

// Talks to the account routes on the product API (03-Server-Code/src/routes/auth.js and account.js).
// VITE_API_BASE can point local development at a local API; otherwise it is the same server as the catalog.
export const API_BASE = (import.meta.env.VITE_API_BASE || API_URL.replace(/\/api\/products$/, '')).replace(/\/$/, '')

export class AuthError extends Error {
  constructor(message, { status = 0, field = null } = {}) {
    super(message)
    this.status = status
    this.field = field
  }
}

export async function api(path, { method = 'GET', body, token } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new AuthError('We couldn’t reach the account service. Check your connection and try again.', { status: 0 })
  }
  const data = await response.json().catch(() => ({}))
  // 404 means the server hasn't been updated with accounts yet.
  if (response.status === 404 && !data.error) throw new AuthError('Accounts aren’t switched on yet. Please try again later.', { status: 404 })
  if (!response.ok) throw new AuthError(data.error || 'Something went wrong. Please try again.', { status: response.status, field: data.field || null })
  return data
}

export const PASSWORD_HINT = 'At least 10 characters. A short phrase you’ll remember works well.'
