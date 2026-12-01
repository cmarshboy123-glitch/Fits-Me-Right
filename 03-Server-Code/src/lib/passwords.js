import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'

// Password hashing with Node's built-in scrypt (no extra dependency). Stored as
// scrypt$N$r$p$salt$hash so the cost can be raised later without breaking old hashes.
const scryptAsync = promisify(scrypt)
const N = 16384
const R = 8
const P = 1
const KEY_LENGTH = 64

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const hash = await scryptAsync(password.normalize('NFKC'), salt, KEY_LENGTH, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 })
  return ['scrypt', N, R, P, salt.toString('base64'), hash.toString('base64')].join('$')
}

export async function verifyPassword(password, stored) {
  const [scheme, n, r, p, salt, hash] = String(stored || '').split('$')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'base64')
  const actual = await scryptAsync(password.normalize('NFKC'), Buffer.from(salt, 'base64'), expected.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 })
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

// A hash of a well-known password, used when an email has no account so a failed sign-in takes as long
// as a wrong password does (otherwise response time would reveal which emails have accounts).
let decoyHash
export async function decoyVerify(password) {
  decoyHash ||= await hashPassword('decoy-password-for-timing')
  await verifyPassword(password, decoyHash)
  return false
}

// Random tokens for sign-in sessions and reset links. The token goes to the shopper; only its hash is stored.
export const newToken = () => randomBytes(32).toString('base64url')
export const hashToken = (token) => createHash('sha256').update(String(token)).digest('hex')

// Rules shared by sign up, reset and change password.
export function passwordProblem(password, email = '') {
  if (typeof password !== 'string' || password.length < 10) return 'Use at least 10 characters.'
  if (password.length > 200) return 'Use 200 characters or fewer.'
  if (email && password.toLowerCase() === email.toLowerCase()) return 'Your password can’t be your email address.'
  if (/^(.)\1+$/.test(password)) return 'Choose a password that isn’t one repeated character.'
  return null
}
