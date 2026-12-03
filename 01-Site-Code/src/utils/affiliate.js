// Affiliate links: how the site earns money when someone buys after clicking through to a store.
// Step-by-step setup (which networks, what to copy from them, how to test) is in AFFILIATES.md.
//
// Everything here is OFF until a store's affiliate program has approved us. While `affiliateRules` is
// empty, no link changes and the privacy, disclosure, cookie and Help pages say we earn nothing. Adding a
// rule switches that store on: its links get rel="sponsored" and a label on the card, and those pages
// switch to the commission wording (AFFILIATES_ACTIVE). Set LEGAL_UPDATED in src/data/legalPages.js then.
//
// Consent: links on the page always show the store's own address. The tracking link is swapped in only at
// the moment of a click, and only if the visitor allowed "Advertising and affiliate" in the cookie
// choices (hasConsent('marketing')), because the network sets its own cookie when the link is followed.
// Visitors who said no, or haven't chosen, go straight to the store and we earn nothing from that click.
// Changing that (for example tracking until someone opts out) is a decision for the owner and a lawyer,
// and the Privacy page and cookie banner wording would have to change with it.

import { hasConsent } from './consent'

// Link builders, one per network. Each takes the details the network gives you after approval and returns
// a `wrap(url)` that turns a plain store address into the tracking link. Before switching a store on,
// compare a link from `npm run check:affiliate` with one made by the network's own link builder and click it.
const enc = encodeURIComponent
export const networks = {
  // Rakuten Advertising: your publisher id (the "id" in your links) and the store's advertiser id (MID).
  rakuten: ({ publisherId, advertiserId }) => (url) => `https://click.linksynergy.com/deeplink?id=${enc(publisherId)}&mid=${enc(advertiserId)}&murl=${enc(url)}`,
  // Awin: your publisher id and the store's advertiser id.
  awin: ({ publisherId, advertiserId }) => (url) => `https://www.awin1.com/cread.php?awinmid=${enc(advertiserId)}&awinaffid=${enc(publisherId)}&ued=${enc(url)}`,
  // CJ (Commission Junction): your website's PID. CJ's "deep link" form takes the store address at the end.
  cj: ({ pid, host = 'www.anrdoezrs.net' }) => (url) => `https://${host}/links/${enc(pid)}/type/dlg/${url}`,
  // Impact: paste the brand's tracking link from Impact (it looks like https://brand.sjv.io/c/123/456/789);
  // the store address goes in its "u" parameter.
  impact: ({ trackingLink }) => (url) => {
    const link = new URL(trackingLink)
    link.searchParams.set('u', url)
    return link.toString()
  },
  // Programs that add a code to the store's own address (Shopify Collabs, many in-house brand programs):
  // give the exact parameters from the program, for example { ref: 'fitsmeright' }.
  storeParams: (params) => (url) => {
    const link = new URL(url)
    Object.entries(params).forEach(([key, value]) => link.searchParams.set(key, value))
    return link.toString()
  },
}

// One rule per approved store. `hosts` are store hostnames without "www."; `network` is just a note.
// Examples (placeholders, not real ids):
//   { store: 'Faherty', network: 'Impact', hosts: ['fahertybrand.com'], wrap: networks.impact({ trackingLink: 'https://faherty.sjv.io/c/0000000/000000/00000' }) },
//   { store: 'Kith', network: 'Rakuten', hosts: ['kith.com'], wrap: networks.rakuten({ publisherId: 'YOUR_ID', advertiserId: '00000' }) },
//   { store: 'Princess Polly', network: 'Awin', hosts: ['us.princesspolly.com'], wrap: networks.awin({ publisherId: '000000', advertiserId: '00000' }) },
export const affiliateRules = []

export const AFFILIATES_ACTIVE = affiliateRules.length > 0

export function ruleFor(url) {
  if (!AFFILIATES_ACTIVE) return null
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return affiliateRules.find((rule) => rule.hosts.some((name) => host === name || host.endsWith(`.${name}`))) || null
  } catch {
    return null
  }
}

// The address to open for a store link right now: the tracking link when the store has a rule and the
// visitor allowed affiliate cookies, otherwise the store's own address.
export function trackedUrl(url) {
  const rule = ruleFor(url)
  if (!rule || !hasConsent('marketing')) return url
  try {
    return rule.wrap(url)
  } catch {
    return url
  }
}

export const isAffiliateLink = (url) => Boolean(ruleFor(url))

// Search engines ask that paid links carry rel="sponsored".
export const outboundRel = (url) => (ruleFor(url) ? 'sponsored noopener noreferrer' : 'noreferrer')

// Swaps the tracking link in at click time (left click, middle click, Enter) and puts the store address
// back straight after, so the page never holds a tracking link and a changed cookie choice applies at once.
// Installed once for the whole site (see main.jsx); does nothing while no store has a rule.
export function installAffiliateClicks(root = document) {
  if (!AFFILIATES_ACTIVE) return () => {}
  const swap = (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!link || !/^https?:/i.test(link.href)) return
    const plain = link.href
    const tracked = trackedUrl(plain)
    if (tracked === plain) return
    link.href = tracked
    window.setTimeout(() => { link.href = plain }, 0)
  }
  root.addEventListener('click', swap, true)
  root.addEventListener('auxclick', swap, true)
  return () => {
    root.removeEventListener('click', swap, true)
    root.removeEventListener('auxclick', swap, true)
  }
}
