import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { readStorage, writeStorage } from '../utils/persist'

// The wishlist lives in this browser's localStorage. When the shopper is signed in, AuthContext also keeps a
// copy on their account (inside the Look Book copy, as a short snapshot of each item) so it follows them to
// other devices; signed out, nothing is sent anywhere.
const WishlistContext = createContext(null)
const WISHLIST_KEY = 'fits-me-right:wishlist'
const MAX_ITEMS = 500

const keyOf = (item) => String(item?.id)
const readItems = () => { const saved = readStorage(WISHLIST_KEY, []); return Array.isArray(saved) ? saved : [] }

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(readItems)

  useEffect(() => { writeStorage(WISHLIST_KEY, items) }, [items])

  const isSaved = useCallback((id) => items.some((item) => keyOf(item) === String(id)), [items])

  const toggle = useCallback((product) => {
    setItems((current) => (
      current.some((item) => keyOf(item) === keyOf(product))
        ? current.filter((item) => keyOf(item) !== keyOf(product))
        : [...current, product]
    ))
  }, [])

  const remove = useCallback((id) => setItems((current) => current.filter((item) => keyOf(item) !== String(id))), [])
  const clear = useCallback(() => setItems([]), [])

  // For account sync: add the account's items this device doesn't have yet (keeping this device's order), or
  // take the account's list as it is (used when this device has no unsaved changes, so removals elsewhere stick).
  const mergeIn = useCallback((incoming) => {
    if (!Array.isArray(incoming)) return
    setItems((current) => {
      const have = new Set(current.map(keyOf))
      const added = incoming.filter((item) => item && item.id != null && !have.has(keyOf(item)))
      return added.length ? [...current, ...added].slice(0, MAX_ITEMS) : current
    })
  }, [])
  const replaceAll = useCallback((incoming) => {
    setItems(Array.isArray(incoming) ? incoming.filter((item) => item && item.id != null).slice(0, MAX_ITEMS) : [])
  }, [])

  const value = useMemo(() => ({ items, count: items.length, isSaved, toggle, remove, clear, mergeIn, replaceAll }), [items, isSaved, toggle, remove, clear, mergeIn, replaceAll])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used within WishlistProvider')
  return context
}
