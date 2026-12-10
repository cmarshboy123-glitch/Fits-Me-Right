import { useEffect, useState } from 'react'

// "Get the FMR app": Fits Me Right can be added to a phone's or computer's home screen and opens in its own window,
// like an app. It is the same site (same pages, same data on the device), so installing it collects nothing new.
// Chrome, Edge and Android browsers offer an install prompt (the `beforeinstallprompt` event, which fires early, so
// it is caught here as soon as this file loads); Safari on iPhone and iPad has no prompt, only Share > Add to Home
// Screen, which the Get the app page explains. There is no App Store or Google Play app.

let deferredPrompt = null
let installedNow = false
const listeners = new Set()
const notify = () => listeners.forEach((listener) => listener())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault() // We show our own button on the Get the app page instead of the browser's mini bar.
    deferredPrompt = event
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    installedNow = true
    notify()
  })
}

export const isStandalone = () => typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

export function devicePlatform() {
  if (typeof navigator === 'undefined') return 'other'
  const ua = navigator.userAgent || ''
  // iPadOS reports itself as a Mac, so a touch screen is the giveaway.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'other'
}

export function useInstallApp() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const listener = () => setTick((tick) => tick + 1)
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, [])
  const install = async () => {
    if (!deferredPrompt) return 'unavailable'
    const prompt = deferredPrompt
    deferredPrompt = null
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    notify()
    return outcome // 'accepted' or 'dismissed'
  }
  return { canPrompt: Boolean(deferredPrompt), installed: installedNow || isStandalone(), platform: devicePlatform(), install }
}
