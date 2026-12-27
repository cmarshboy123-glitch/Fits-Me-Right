import { useSyncExternalStore } from 'react'
import { snapshot } from '../context/LookBookContext'
import { readStorage, writeStorage } from './persist'

// Recently viewed: the last pieces the shopper opened (at the store, or on a shared piece's page), newest first.
// It lives in this browser's localStorage only and is never sent to us or copied to an account; see the Privacy page.
const RECENT_KEY = 'fits-me-right:recent'
const MAX_RECENT = 24

const read = () => {
  const saved = readStorage(RECENT_KEY, [])
  return Array.isArray(saved) ? saved.filter((product) => product && product.id != null).slice(0, MAX_RECENT) : []
}

let items = read()
const listeners = new Set()
const set = (next) => {
  items = next
  writeStorage(RECENT_KEY, items)
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Another tab changed the list (or cleared this site's data): show the same thing here.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== RECENT_KEY && event.key !== null) return
    items = read()
    listeners.forEach((listener) => listener())
  })
}

export function recordView(product) {
  // Sample listings (store search only) aren't real pieces, so they are not remembered.
  if (product?.id == null || !product.productUrl) return
  set([snapshot(product), ...read().filter((item) => String(item.id) !== String(product.id))].slice(0, MAX_RECENT))
}
export const removeRecent = (id) => set(read().filter((item) => String(item.id) !== String(id)))
export const clearRecent = () => set([])

// For links that open a piece at its store: a normal click or a middle click (new tab) both count as viewing it.
export const viewHandlers = (product) => ({
  onClick: () => recordView(product),
  onAuxClick: (event) => { if (event.button === 1) recordView(product) },
})

export const useRecentlyViewed = () => useSyncExternalStore(subscribe, () => items)
