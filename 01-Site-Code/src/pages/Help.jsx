import { Link } from 'react-router-dom'
import SupportPage from '../components/SupportPage'
import { useConsent } from '../context/ConsentContext'
import { AFFILIATES_ACTIVE } from '../utils/affiliate'

const groups = [
  {
    title: 'Shopping',
    items: [
      {
        q: 'Does Fits Me Right sell anything directly?',
        a: AFFILIATES_ACTIVE
          ? 'No. Every product links out to the retailer that actually sells it. We don’t process payments or hold your card details. Some links are affiliate links, marked on the card, which means the store may pay us a commission if you buy.'
          : 'No. Every product links out to the retailer that actually sells it. We don’t process payments, hold your card details, or take a cut of the sale.',
      },
      {
        q: 'Can I buy several pieces at once?',
        a: 'Tap “Add to bag” under any piece (or “Add all to your bag” on your wishlist). Your bag sorts everything by store and gives you a short checklist for each one. For most stores you can pick your size right in the bag (the sizes and stock come live from the store), and “Check out at” then opens that store’s own checkout with your pieces and sizes already in. For the others: open each piece, add it to that store’s basket in your size, then check out on the store’s own site. Many stores offer Shop Pay, Apple Pay or PayPal, which fill in your card and address for you. Each store is paid separately, because each one sells and ships its own pieces; we never take payment. Your bag is kept in this browser only.',
        link: ['/bag', 'Open your bag'],
      },
      {
        q: 'Why do some items say “View at” a store and others say “Search at” a store?',
        a: '“View at” links straight to the exact page we confirmed at that store, and the card says the date we checked it. When we haven’t confirmed an exact link yet, “Search at” opens a live search at that retailer for the same item instead of a dead end.',
      },
      {
        q: 'How current are the prices and sizes shown?',
        a: 'Prices and size availability are snapshots meant to help you compare. The retailer always has the final, live price and stock — we note the date a listing was last checked where we can.',
      },
      {
        q: 'Where do the listings come from, and do you earn money from them?',
        a: `Most are real products from stores’ own public product pages and feeds. A smaller set are sample listings (an example name and price, not a specific item in stock). They are hidden unless you turn them on in the shop’s filters. ${AFFILIATES_ACTIVE ? 'Some links are affiliate links and may earn us a commission, and they are marked.' : 'We don’t earn anything when you click or buy.'} The full explanation is on our How our listings work page.`,
        link: ['/disclosures', 'How our listings work'],
      },
      {
        q: 'Who handles delivery, returns and sizing questions about an order?',
        a: 'The store you bought from. We never take orders, so we can’t see or change one.',
        link: ['/delivery-returns', 'Delivery & returns'],
      },
      {
        q: 'Do you offer sizing and style advice?',
        a: 'Our Fit Guide collects published stylist tips by body type, and the Style Edit narrows the shop to your body type, budget and occasion. For a question about one item, write to us and we’ll do our best.',
        link: ['/fit-guide', 'Open the Fit Guide'],
      },
      {
        q: 'Can I sell my own clothes on Fits Me Right?',
        a: 'Not directly. We don’t take listings, hold items or handle payments. Our Sell your clothes page points you to resale marketplaces that do, with a few simple steps for getting your clothes ready to sell.',
        link: ['/thrift-corner', 'Sell your clothes'],
      },
    ],
  },
  {
    title: 'Your saved items',
    items: [
      {
        q: 'Do I need an account?',
        a: 'No. Everything works without one: your wishlist, Look Book and saved style profiles are stored in your browser on this device. An account is optional. If you create one (an email address and a password), your Look Book and wishlist are also kept on your account, so they show up on any device you sign in on.',
        link: ['/sign-up', 'Create an account'],
      },
      {
        q: 'I’ve forgotten my password. How do I get back in?',
        a: 'On the sign-in page, choose “Forgotten your password?” and enter the email address you signed up with. We’ll email you a link to choose a new one. The link works once and expires after an hour, and using it signs you out on every other device. We can’t see or send you your old password, because we never store it.',
        link: ['/forgot-password', 'Reset your password'],
      },
      {
        q: 'What is the Look Book?',
        a: 'Your own style record, in three parts. Looks: pull items you’ve saved into named outfits, like “cousin’s wedding”, with notes on the size you chose, how it fits and how it looks on you. Purchases: keep a list of what you’ve bought (anywhere), with what you paid, the size and how it worked out. Styling advice: save tips worth remembering, from a stylist, a friend or yourself, and tie them to a piece you own. Signed out, it is saved only in this browser; signed in, it is also kept on your account.',
        link: ['/look-book', 'Open your Look Book'],
      },
      {
        q: 'Will my wishlist follow me to another device?',
        a: 'Yes, if you sign in. Signed out, it’s saved in this browser only, and clearing your browser data clears it. Create a free account (or sign in) and your wishlist is kept on your account too, so it appears on any device you sign in on. Items you hearted before signing in are added to it.',
      },
    ],
  },
  {
    title: 'Privacy and cookies',
    items: [
      {
        q: 'Do you use cookies?',
        a: 'Not for analytics or advertising. We keep a few things in your browser so the site works (your wishlist, bag, Look Book, saved profiles and your cookie choice). If we ever add analytics or advertising cookies, they stay off unless you allow them.',
        link: ['/privacy', 'Read the privacy page'],
      },
      {
        q: 'How do I change my cookie choice?',
        cookieButton: true,
      },
    ],
  },
  {
    title: 'Problems',
    items: [
      {
        q: 'I found a broken link or wrong price. What do I do?',
        a: 'Tell us which item and which store. We rely on reports like this to keep the marketplace accurate.',
        link: ['/contact', 'Contact us'],
      },
      {
        q: 'Do you have a phone line or live chat?',
        a: 'No. We’re reachable by email, and the contact page makes it quick to write.',
        link: ['/contact', 'Contact us'],
      },
    ],
  },
]

export default function Help() {
  const { openSettings } = useConsent()
  const shaped = groups.map((group) => ({
    ...group,
    items: group.items.map((item) => (item.cookieButton
      ? { q: item.q, children: <p>Use “Cookie settings” at the bottom of any page, or <button type="button" onClick={openSettings} className="text-black underline underline-offset-4">open it here</button>. You can allow or turn off the optional categories whenever you like.</p> }
      : item)),
  }))

  return (
    <SupportPage
      title="Help & FAQs."
      intro="Answers to what we hear most. Can’t find yours? Write to us."
      groups={shaped}
    >
      <nav aria-label="Customer care" className="mt-10 grid grid-cols-2 gap-px border border-neutral-300 bg-neutral-300 text-center sm:grid-cols-4">
        {[['Contact us', '/contact'], ['Delivery & returns', '/delivery-returns'], ['Accessibility', '/accessibility'], ['Privacy', '/privacy']].map(([label, to]) => (
          <Link key={to} to={to} className="flex min-h-14 items-center justify-center bg-white px-3 text-[11px] font-semibold uppercase tracking-[.14em] transition hover:bg-neutral-50">{label}</Link>
        ))}
      </nav>
    </SupportPage>
  )
}
