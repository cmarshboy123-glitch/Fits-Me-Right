import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../services/authService'
import { readStorage, writeStorage } from '../utils/persist'
import { snapshot, useLookBook } from './LookBookContext'
import { useWishlist } from './WishlistContext'
import { clearRecent } from '../utils/recentlyViewed'

// Shopper accounts: sign up, sign in, sign out, password reset, and keeping the Look Book and wishlist on the account.
// The sign-in token is kept in this browser's localStorage (no cookies) and sent only to our API.
// Passwords are sent once over HTTPS to the API, which stores only a salted hash; they are never kept here.
const SESSION_KEY = 'fits-me-right:session'
// Which account the Look Book on this device was last synced with, and whether it has changes not yet saved.
const SYNC_KEY = 'fits-me-right:lookbook-sync'
const SAVE_DELAY = 1200

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { data: lookBookData, mergeIn: mergeLookBook, replaceAll: replaceLookBook } = useLookBook()
  const wishlist = useWishlist()
  const { mergeIn: mergeWishlist, replaceAll: replaceWishlist } = wishlist
  // What is kept on the account: the Look Book's three lists plus the wishlist (a short snapshot of each item).
  const data = useMemo(() => ({ ...lookBookData, wishlist: wishlist.items.map(snapshot) }), [lookBookData, wishlist.items])
  const mergeIn = useCallback((incoming) => { mergeLookBook(incoming); mergeWishlist(incoming?.wishlist) }, [mergeLookBook, mergeWishlist])
  // A copy saved before the wishlist was synced has no wishlist list: keep this device's wishlist then.
  const replaceAll = useCallback((incoming) => { replaceLookBook(incoming); if (Array.isArray(incoming?.wishlist)) replaceWishlist(incoming.wishlist) }, [replaceLookBook, replaceWishlist])
  const [session, setSession] = useState(() => readStorage(SESSION_KEY, null))
  const [status, setStatus] = useState(() => (readStorage(SESSION_KEY, null)?.token ? 'checking' : 'signed-out'))
  const [sync, setSync] = useState('idle') // idle | loading | saving | saved | error
  const ready = useRef(false)
  const lastSaved = useRef('')
  const token = session?.token || null
  const user = session?.user || null

  const save = useCallback((next) => {
    setSession(next)
    writeStorage(SESSION_KEY, next)
  }, [])

  const forget = useCallback(() => {
    ready.current = false
    lastSaved.current = ''
    save(null)
    writeStorage(SYNC_KEY, null)
    setStatus('signed-out')
    setSync('idle')
  }, [save])

  // After signing in (or on a return visit), bring this device and the account together. If this device last
  // synced with the same account and has nothing unsaved, the account's copy wins (so deletions made on another
  // device stick). Otherwise the two are merged, keeping everything, and the result is saved back.
  const loadLookBook = useCallback(async (activeToken, activeUser) => {
    setSync('loading')
    try {
      const { lookBook } = await api('/api/account/lookbook', { token: activeToken })
      const local = readStorage(SYNC_KEY, null)
      if (local?.userId === activeUser.id && !local.dirty) replaceAll(lookBook)
      else mergeIn(lookBook)
      writeStorage(SYNC_KEY, { userId: activeUser.id, dirty: true })
      ready.current = true
      setSync('saved')
    } catch (error) {
      if (error.status === 401) forget()
      else setSync('error')
    }
  }, [forget, mergeIn, replaceAll])

  // Check a saved sign-in once on load.
  useEffect(() => {
    if (!token || status !== 'checking') return
    let cancelled = false
    api('/api/auth/me', { token })
      .then(({ user: fresh }) => {
        if (cancelled) return
        save({ token, user: fresh })
        setStatus('signed-in')
        loadLookBook(token, fresh)
      })
      .catch((error) => {
        if (cancelled) return
        if (error.status === 401) forget()
        else setStatus('signed-in') // Offline or API unreachable: stay signed in; syncing resumes on the next visit.
      })
    return () => { cancelled = true }
  }, [token, status, save, forget, loadLookBook])

  // Save Look Book changes to the account a moment after they stop.
  useEffect(() => {
    if (!ready.current || !token || !user) return undefined
    const json = JSON.stringify(data)
    if (json === lastSaved.current) return undefined
    writeStorage(SYNC_KEY, { userId: user.id, dirty: true })
    const timer = window.setTimeout(async () => {
      setSync('saving')
      try {
        await api('/api/account/lookbook', { method: 'PUT', token, body: { lookBook: data } })
        lastSaved.current = json
        writeStorage(SYNC_KEY, { userId: user.id, dirty: false })
        setSync('saved')
      } catch (error) {
        if (error.status === 401) forget()
        else setSync('error')
      }
    }, SAVE_DELAY)
    return () => window.clearTimeout(timer)
  }, [data, token, user, forget])

  const begin = useCallback(async ({ token: fresh, user: freshUser }) => {
    save({ token: fresh, user: freshUser })
    setStatus('signed-in')
    await loadLookBook(fresh, freshUser)
    return freshUser
  }, [save, loadLookBook])

  const signUp = useCallback((email, password) => api('/api/auth/signup', { method: 'POST', body: { email, password } }).then(begin), [begin])
  const signIn = useCallback((email, password) => api('/api/auth/signin', { method: 'POST', body: { email, password } }).then(begin), [begin])
  const requestReset = useCallback((email) => api('/api/auth/forgot', { method: 'POST', body: { email } }), [])
  const resetPassword = useCallback((resetToken, password) => api('/api/auth/reset', { method: 'POST', body: { token: resetToken, password } }).then(begin), [begin])
  const changePassword = useCallback((currentPassword, newPassword) => api('/api/auth/change-password', { method: 'POST', token, body: { currentPassword, newPassword } }), [token])

  // Signing out ends this device's sign-in. Unless the shopper asks to keep it, the Look Book and wishlist are also cleared
  // from this device (it stays on the account), and so is the recently viewed list (which is only ever on the device), so the next person on a shared computer doesn't see it.
  const signOut = useCallback(async ({ keepOnDevice = false } = {}) => {
    if (token) await api('/api/auth/signout', { method: 'POST', token }).catch(() => {})
    forget()
    if (!keepOnDevice) {
      replaceAll({ wishlist: [] })
      clearRecent()
    }
  }, [token, forget, replaceAll])

  const deleteAccount = useCallback(async (password) => {
    await api('/api/account', { method: 'DELETE', token, body: { password } })
    forget()
  }, [token, forget])

  // Calls an account route as the signed-in shopper (stylist pages, consultations). A 401 signs them out here too.
  const authApi = useCallback(async (path, options = {}) => {
    try {
      return await api(path, { ...options, token })
    } catch (error) {
      if (error.status === 401 && token) forget()
      throw error
    }
  }, [token, forget])

  const value = useMemo(() => ({
    user: status === 'signed-out' ? null : user, status, sync,
    signUp, signIn, signOut, requestReset, resetPassword, changePassword, deleteAccount, authApi,
  }), [user, status, sync, signUp, signIn, signOut, requestReset, resetPassword, changePassword, deleteAccount, authApi])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
