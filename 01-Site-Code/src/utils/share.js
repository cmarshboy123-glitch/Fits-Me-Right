import { useSyncExternalStore } from 'react'
import { formatPrice } from './currency'

// Sharing: on a phone or tablet the device's own share menu opens (Messages, WhatsApp, email…); on a computer the
// link is copied. Nothing is sent to us: a shared link holds only the piece's number, never who shared it.
let notice = null
let timer = 0
const listeners = new Set()
const setNotice = (next) => {
  notice = next
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const dismissShareNotice = () => { window.clearTimeout(timer); setNotice(null) }
const announce = (message, name) => {
  window.clearTimeout(timer)
  setNotice({ kind: 'share', message, name, id: Date.now() })
  timer = window.setTimeout(() => setNotice(null), 4000)
}
export const useShareNotice = () => useSyncExternalStore(subscribe, () => notice)

export const pieceUrl = (product) => `${window.location.origin}/piece/${encodeURIComponent(product.id)}`

const usesShareMenu = () => typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches

async function share({ title, text, url, copyText, copied, name }) {
  if (usesShareMenu()) {
    try {
      await navigator.share(url ? { title, text, url } : { title, text })
      return
    } catch (error) {
      if (error?.name === 'AbortError') return // they closed the menu
    }
  }
  try {
    await navigator.clipboard.writeText(copyText)
    announce(copied, name)
  } catch {
    announce('Your browser didn’t allow copying', url || name)
  }
}

export function shareProduct(product) {
  const url = pieceUrl(product)
  return share({ title: product.name, text: `${product.name} at ${product.vendor}`, url, copyText: url, copied: 'Link copied', name: product.name })
}

// A look lives only with the shopper, so there is no page to link to: the pieces are shared as a short list with
// links. Their notes, sizes, ratings and the look's description are left out.
export function shareLook(look) {
  const pieces = look.items.map(({ product }) => `• ${product.name}, ${product.vendor}, ${formatPrice(product)}${product.productUrl ? `\n${pieceUrl(product)}` : ''}`)
  const text = [`${look.name}: a look from Fits Me Right`, ...pieces].join('\n\n')
  return share({ title: look.name, text, copyText: text, copied: 'Look copied, ready to paste', name: look.name })
}
