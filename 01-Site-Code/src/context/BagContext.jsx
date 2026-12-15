import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { readStorage, writeStorage } from '../utils/persist'
import { snapshot } from './LookBookContext'

// The bag is a checkout list, not a real cart: Fits Me Right takes no payment. It keeps the pieces a shopper
// means to buy, grouped by store on the Bag page, so they can open each piece, add it to that store's own basket
// in their size, and check out there. Each line: { product (short snapshot), size, qty, added, addedAt }.
// It lives in this browser's localStorage only (it is not copied to accounts); see the Privacy page.
const BAG_KEY = 'fits-me-right:bag'
const MAX_LINES = 200
const BagContext = createContext(null)

const keyOf = (product) => String(product?.id)
const readLines = () => {
  const saved = readStorage(BAG_KEY, [])
  return Array.isArray(saved) ? saved.filter((line) => line && line.product && line.product.id != null) : []
}

// Only pieces with an exact item page can go in the shopping bag: a sample listing (store search only) has nothing to buy.
export const canBag = (product) => Boolean(product?.productUrl)

// Most stores in the catalogue run on Shopify, whose item pages live under /products/ and whose basket is
// always at /cart. Only for those do we offer a direct "open your basket" link; other stores get item links only.
// Checked in a browser on 2026-12-02 (stores block automated checks); Nanushka has no /cart page, so it is left out.
const NO_BASKET_PAGE = new Set(['www.nanushka.com', 'nanushka.com'])
export function storeBasketUrl(productUrl) {
  try {
    const url = new URL(productUrl)
    return /\/products\//.test(url.pathname) && !NO_BASKET_PAGE.has(url.hostname) ? `${url.origin}/cart` : null
  } catch {
    return null
  }
}

export function BagProvider({ children }) {
  const [lines, setLines] = useState(readLines)
  useEffect(() => { writeStorage(BAG_KEY, lines) }, [lines])

  // A short confirmation ("Added to your shopping bag"), shown by the same toast as the wishlist's.
  const [notice, setNotice] = useState(null)
  const noticeTimer = useRef(0)
  const linesRef = useRef(lines)
  linesRef.current = lines
  const announce = useCallback((next) => {
    window.clearTimeout(noticeTimer.current)
    setNotice({ ...next, kind: 'bag', id: Date.now() })
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4000)
  }, [])
  useEffect(() => () => window.clearTimeout(noticeTimer.current), [])
  const dismissNotice = useCallback(() => { window.clearTimeout(noticeTimer.current); setNotice(null) }, [])

  const inBag = useCallback((id) => lines.some((line) => keyOf(line.product) === String(id)), [lines])

  // Adds pieces that aren't in the shopping bag yet (sample listings are skipped). Returns how many were added.
  const add = useCallback((products, { quiet = false } = {}) => {
    const list = (Array.isArray(products) ? products : [products]).filter(canBag)
    const have = new Set(linesRef.current.map((line) => keyOf(line.product)))
    const fresh = list.filter((product) => !have.has(keyOf(product)))
    if (fresh.length) {
      const stamp = new Date().toISOString()
      setLines((current) => [...current, ...fresh.map((product) => ({ product: snapshot(product), size: '', qty: 1, added: false, addedAt: stamp }))].slice(0, MAX_LINES))
    }
    if (!quiet) announce({ saved: true, name: fresh.length === 1 ? fresh[0].name : `${fresh.length} pieces`, count: fresh.length })
    return fresh.length
  }, [announce])

  const remove = useCallback((id) => setLines((current) => current.filter((line) => keyOf(line.product) !== String(id))), [])
  const update = useCallback((id, patch) => setLines((current) => current.map((line) => (keyOf(line.product) === String(id) ? { ...line, ...patch } : line))), [])
  const clear = useCallback(() => setLines([]), [])
  const toggle = useCallback((product) => {
    if (linesRef.current.some((line) => keyOf(line.product) === keyOf(product))) {
      remove(product.id)
      announce({ saved: false, name: product?.name || 'This piece' })
    } else {
      add(product)
    }
  }, [add, remove, announce])

  const count = useMemo(() => lines.reduce((sum, line) => sum + (Number(line.qty) || 1), 0), [lines])

  const value = useMemo(() => ({ lines, count, inBag, add, remove, update, clear, toggle, notice, dismissNotice }), [lines, count, inBag, add, remove, update, clear, toggle, notice, dismissNotice])
  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export function useBag() {
  const context = useContext(BagContext)
  if (!context) throw new Error('useBag must be used within BagProvider')
  return context
}
