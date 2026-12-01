import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { readStorage, writeStorage } from '../utils/persist'

// The Look Book has three parts, all written by the shopper:
// - looks: pieces they have saved, grouped into outfits, with their own notes on fit and how each looks on them;
// - purchases: things they have already bought (anywhere; the site sells nothing, so these are typed in or
//   copied from a saved listing), with the size, fit and how it worked out;
// - advice: styling notes they want to keep (from a stylist, a friend, themselves), optionally tied to a purchase.
// It lives in this browser's localStorage. If the shopper signs in, AuthContext also keeps a copy on their
// account so it follows them to other devices (see the Privacy page); signed out, nothing is sent anywhere.
const LOOKBOOK_KEY = 'fits-me-right:lookbook'
const PURCHASES_KEY = 'fits-me-right:purchases'
const ADVICE_KEY = 'fits-me-right:advice'
const MAX_RECORDS = 500

// Only what the page needs to show an item again later, so a look keeps working even if the catalog changes.
export const snapshot = (product) => ({
  id: product.id,
  name: product.name,
  vendor: product.vendor,
  brand: product.brand,
  price: product.price,
  currency: product.currency,
  imageUrl: product.imageUrl,
  productUrl: product.productUrl,
  verifiedAt: product.verifiedAt,
  category: product.category,
  color: product.color,
  gender: product.gender,
})

const newId = (prefix = 'look') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
const today = () => new Date().toISOString().slice(0, 10)
const readList = (key) => { const saved = readStorage(key, []); return Array.isArray(saved) ? saved : [] }

// Merge two lists of records by id. Records only on one side are kept; for the same id the one edited last wins.
export function mergeById(a = [], b = []) {
  const byId = new Map()
  for (const record of [...a, ...b]) {
    if (!record || typeof record.id !== 'string') continue
    const have = byId.get(record.id)
    if (!have || (record.updatedAt || '') > (have.updatedAt || '')) byId.set(record.id, record)
  }
  return [...byId.values()].slice(0, MAX_RECORDS)
}
const stamp = (record) => ({ ...record, updatedAt: new Date().toISOString() })
// Changes one look and marks when, so syncing between devices keeps the latest edit.
const editIn = (lookId, change) => (current) => current.map((look) => (look.id === lookId ? stamp(change(look)) : look))

const LookBookContext = createContext(null)

export function LookBookProvider({ children }) {
  const [looks, setLooks] = useState(() => readList(LOOKBOOK_KEY))
  const [purchases, setPurchases] = useState(() => readList(PURCHASES_KEY))
  const [advice, setAdvice] = useState(() => readList(ADVICE_KEY))

  useEffect(() => { writeStorage(LOOKBOOK_KEY, looks) }, [looks])
  useEffect(() => { writeStorage(PURCHASES_KEY, purchases) }, [purchases])
  useEffect(() => { writeStorage(ADVICE_KEY, advice) }, [advice])

  const createLook = useCallback(({ name, occasion }) => {
    const id = newId()
    setLooks((current) => [...current, stamp({ id, name: name.trim() || 'Untitled look', occasion: occasion || '', note: '', items: [], createdAt: today() })])
    return id
  }, [])

  const updateLook = useCallback((lookId, patch) => {
    setLooks(editIn(lookId, (look) => ({ ...look, ...patch })))
  }, [])

  const deleteLook = useCallback((lookId) => {
    setLooks((current) => current.filter((look) => look.id !== lookId))
  }, [])

  const addItems = useCallback((lookId, products) => {
    setLooks(editIn(lookId, (look) => {
      const have = new Set(look.items.map((item) => item.product.id))
      const added = products.filter((product) => !have.has(product.id)).map((product) => ({ product: snapshot(product), size: '', fit: '', rating: 0, note: '' }))
      return { ...look, items: [...look.items, ...added] }
    }))
  }, [])

  const removeItem = useCallback((lookId, productId) => {
    setLooks(editIn(lookId, (look) => ({ ...look, items: look.items.filter((item) => item.product.id !== productId) })))
  }, [])

  const updateItem = useCallback((lookId, productId, patch) => {
    setLooks(editIn(lookId, (look) => ({ ...look, items: look.items.map((item) => (item.product.id === productId ? { ...item, ...patch } : item)) })))
  }, [])

  // Purchases: { id, name, store, price, currency, boughtOn, size, fit, rating, note, url, imageUrl, productId }.
  // Prices here are what the shopper says they paid, never a catalog price claim.
  const addPurchase = useCallback((fields) => {
    const id = newId('buy')
    setPurchases((current) => [stamp({ id, name: '', store: '', price: '', currency: 'USD', boughtOn: today(), size: '', fit: '', rating: 0, note: '', url: '', imageUrl: '', productId: null, createdAt: today(), ...fields }), ...current])
    return id
  }, [])

  // A saved listing the shopper bought: copies the name, store, photo and link; the price paid is theirs to fill in.
  const addPurchaseFromProduct = useCallback((product) => {
    const item = snapshot(product)
    return addPurchase({ name: item.name || '', store: item.vendor || '', url: item.productUrl || '', imageUrl: item.imageUrl || '', productId: item.id ?? null, currency: item.currency || 'USD' })
  }, [addPurchase])

  const updatePurchase = useCallback((purchaseId, patch) => {
    setPurchases((current) => current.map((purchase) => (purchase.id === purchaseId ? stamp({ ...purchase, ...patch }) : purchase)))
  }, [])

  const deletePurchase = useCallback((purchaseId) => {
    setPurchases((current) => current.filter((purchase) => purchase.id !== purchaseId))
    setAdvice((current) => current.map((note) => (note.purchaseId === purchaseId ? stamp({ ...note, purchaseId: null }) : note)))
  }, [])

  // Styling advice: { id, title, text, source, occasion, purchaseId }.
  const addAdvice = useCallback((fields) => {
    const id = newId('tip')
    setAdvice((current) => [stamp({ id, title: '', text: '', source: '', occasion: '', purchaseId: null, createdAt: today(), ...fields }), ...current])
    return id
  }, [])

  const updateAdvice = useCallback((adviceId, patch) => {
    setAdvice((current) => current.map((note) => (note.id === adviceId ? stamp({ ...note, ...patch }) : note)))
  }, [])

  const deleteAdvice = useCallback((adviceId) => {
    setAdvice((current) => current.filter((note) => note.id !== adviceId))
  }, [])

  // For account sync: everything in one object, and a way to merge in a copy from the account.
  const data = useMemo(() => ({ looks, purchases, advice }), [looks, purchases, advice])
  const mergeIn = useCallback((incoming) => {
    if (!incoming || typeof incoming !== 'object') return
    setLooks((current) => mergeById(current, incoming.looks))
    setPurchases((current) => mergeById(current, incoming.purchases))
    setAdvice((current) => mergeById(current, incoming.advice))
  }, [])
  const replaceAll = useCallback((incoming) => {
    const list = (value) => (Array.isArray(value) ? value.slice(0, MAX_RECORDS) : [])
    setLooks(list(incoming?.looks))
    setPurchases(list(incoming?.purchases))
    setAdvice(list(incoming?.advice))
  }, [])

  const value = useMemo(() => ({
    looks, purchases, advice, data, count: looks.length,
    createLook, updateLook, deleteLook, addItems, removeItem, updateItem,
    addPurchase, addPurchaseFromProduct, updatePurchase, deletePurchase,
    addAdvice, updateAdvice, deleteAdvice, mergeIn, replaceAll,
  }), [looks, purchases, advice, data, createLook, updateLook, deleteLook, addItems, removeItem, updateItem, addPurchase, addPurchaseFromProduct, updatePurchase, deletePurchase, addAdvice, updateAdvice, deleteAdvice, mergeIn, replaceAll])

  return <LookBookContext.Provider value={value}>{children}</LookBookContext.Provider>
}

export function useLookBook() {
  const context = useContext(LookBookContext)
  if (!context) throw new Error('useLookBook must be used within LookBookProvider')
  return context
}
