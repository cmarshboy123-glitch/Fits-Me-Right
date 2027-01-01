import { Link } from 'react-router-dom'
import SupportPage from '../components/SupportPage'
import { useConsent } from '../context/ConsentContext'
import { AI_PICKS_OPEN, EMAILS_OPEN, GURU_OPEN, ORDERS_OPEN } from '../data/services'
import { AFFILIATES_ACTIVE } from '../utils/affiliate'

const groups = [
  {
    title: 'Shopping',
    items: [
      {
        q: 'Does Fits Me Right sell anything directly?',
        a: ORDERS_OPEN
          ? `Every product links to the store that sells it, and you can buy there yourself. If you’d rather, ask us to buy pieces for you: we send a quote with the full price, including our fee, and you pay us by card.${AFFILIATES_ACTIVE ? ' Some store links are affiliate links, marked on the card, which means the store may pay us a commission if you buy.' : ''}`
          : AFFILIATES_ACTIVE
          ? 'No. Every product links out to the retailer that actually sells it. We don’t process payments or hold your card details. Some links are affiliate links, marked on the card, which means the store may pay us a commission if you buy.'
          : 'No. Every product links out to the retailer that actually sells it. We don’t process payments, hold your card details, or take a cut of the sale.',
      },
      {
        q: 'Can I buy several pieces at once?',
        a: `Tap “Add to shopping bag” under any piece (or “Add all to your shopping bag” on your wishlist). Your shopping bag sorts everything by store and gives you a short checklist for each one. For most stores you can pick your size right in the shopping bag (the sizes and stock come live from the store), and “Check out at” then opens that store’s own checkout with your pieces and sizes already in. For the others: open each piece, add it to that store’s basket in your size, then check out on the store’s own site. Many stores offer Shop Pay, Apple Pay or PayPal, which fill in your card and address for you. Each store is paid separately, because each one sells and ships its own pieces${ORDERS_OPEN ? '. If you’d rather pay once, choose “Ask us to buy it for you” in your shopping bag' : '; we never take payment'}. Your shopping bag is kept in this browser only.`,
        link: ['/bag', 'Open your shopping bag'],
      },
      {
        q: 'Why do some items say “View at” a store and others say “Search at” a store?',
        a: '“View at” links straight to the exact page we confirmed at that store, and the card says the date we checked it. When we haven’t confirmed an exact link yet, “Search at” opens a live search at that retailer for the same item instead of a dead end.',
      },
      {
        q: 'How current are the prices and sizes shown?',
        a: 'We refresh the shop’s prices from the stores’ own listings regularly, and each one shows the date it was read. In your shopping bag, wishlist and recently viewed pieces, and on a piece someone shared with you, we also check the price with the store there and then where it lets us, and show the time. The retailer always has the final, live price and stock — we note the date a listing was last checked where we can.',
      },
      {
        q: 'Where do the listings come from, and do you earn money from them?',
        a: `Most are real products from stores’ own public product pages and feeds. A smaller set are sample listings (an example name and price, not a specific item in stock). They are hidden unless you turn them on in the shop’s filters. ${AFFILIATES_ACTIVE ? 'Some links are affiliate links and may earn us a commission, and they are marked.' : 'We don’t earn anything when you click or buy.'} The full explanation is on our How our listings work page.`,
        link: ['/disclosures', 'How our listings work'],
      },
      {
        q: 'Who handles delivery, returns and sizing questions about an order?',
        a: ORDERS_OPEN ? 'If you bought from the store yourself, the store does: we can’t see or change that order. If we bought it for you, the store still sends it, but write to us about anything else.' : 'The store you bought from. We never take orders, so we can’t see or change one.',
        link: ['/delivery-returns', 'Delivery & returns'],
      },
      {
        q: 'Do you offer sizing and style advice?',
        a: 'Our Fit Guide collects published stylist tips by body type, the Style Edit narrows the shop to your body type, budget and occasion, and you can ask one of our independent stylists for personal advice (see Stylists below). For a question about one item, write to us and we’ll do our best.',
        link: ['/fit-guide', 'Open the Fit Guide'],
      },
      ...(GURU_OPEN ? [{
        q: 'Who is the Fashion Guru?',
        a: 'An AI, not a person. You tell it the look you want, it helps you work out a fashion profile, and we search our own listings for its ideas, so every piece comes from a store on this site. Your answers and messages go to Claude, an AI service by Anthropic, without your name, email or account. It can be wrong, so check the photo and the store’s size chart. For advice from a person, ask one of our stylists.',
        link: ['/concierge', 'Consult the Fashion Guru'],
      }] : []),
      {
        q: 'How does Shop by body type choose pieces?',
        a: `You choose a body type and, if you like, a category, price and size. We show everything on our site that suits those choices, starting with the clothes our Fit Guide suggests${AI_PICKS_OPEN ? ', and an AI chooses among them. It can only choose pieces already on our site, and it reads the listing rather than the photo' : ''}. Stores don’t say which body type a piece suits, so check the store’s size chart.`,
        link: ['/body-type', 'Shop by body type'],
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
        q: 'Is there a Fits Me Right app?',
        a: 'Yes: add Fits Me Right to your home screen and it opens full screen like an app. On iPhone and iPad, open the site in Safari, tap Share, then “Add to Home Screen”. On Android, open it in Chrome and choose “Install app” from the menu. It’s free and isn’t in the App Store or Google Play, because it’s the same site saved to your device.',
        link: ['/app', 'Get the FMR app'],
      },
      {
        q: 'Where can I see everything I’ve saved?',
        a: 'My items gathers your wishlist, shopping bag, recently viewed pieces, looks, purchase history, styling advice and style profiles in one list, with how many of each you have.',
        link: ['/my-items', 'My items'],
      },
      {
        q: 'How do I find a piece I looked at earlier?',
        a: 'Recently viewed keeps the last 24 pieces you opened, newest first. It’s at the bottom of the shop and in My items, stays on this device only, and you can clear it at any time.',
        link: ['/recently-viewed', 'Recently viewed'],
      },
      {
        q: 'How do I share a piece or a look?',
        a: 'Tap the share icon under the heart on any piece. On a phone your share menu opens, so you can send it by text, WhatsApp or email; on a computer the link is copied for you to paste. To share a look, open it in your Look Book and choose “Share this look”: it sends the look’s name and its pieces, never your notes, sizes or ratings.',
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
  ...(ORDERS_OPEN ? [{
    title: 'Orders we place for you',
    id: 'orders',
    items: [
      { q: 'How does it work?', a: 'Add pieces to your shopping bag, choose “Ask us to buy it for you”, and tell us your sizes and address. We check each piece with its store and email you a quote. If you accept it, you pay by card and we buy the pieces. Each store then sends its own pieces straight to you, and we email you the tracking.', link: ['/bag', 'Open your shopping bag'] },
      { q: 'What does it cost?', a: 'The quote lists the price of each piece, the stores’ delivery charges, sales tax and our service fee, and the total. Asking is free, and you owe nothing unless you accept and pay.' },
      { q: 'Is it safe to pay?', a: 'You pay on a page run by Stripe, a payment company. We never see or keep your card number.' },
      { q: 'Can I cancel, return something or get a refund?', a: 'Cancel any time before you pay, from your order. After that, write to us straight away. Every quote says how returns and refunds work for that order, so read it before you pay.', link: ['/orders', 'Your orders'] },
      { q: 'Who sends my pieces?', a: 'Each store sends its own, straight to your address. Fits Me Right never holds or ships anything, so pieces from different stores arrive separately.' },
    ],
  }] : []),
  {
    title: 'Stylists',
    id: 'stylists',
    items: [
      {
        q: 'How does asking a stylist work?',
        a: 'Pick a stylist on the Find a stylist page, sign in, and fill in a short brief: what you’d like help with, and anything you want to share about your body type, sizes, likes and budget. The stylist gets an email and can accept or decline. If they accept, they can see your brief and your Look Book’s looks, purchases and wishlist, and their advice and suggested pieces appear in your Look Book under Styling advice. You can have up to three open requests at a time.',
        link: ['/stylists', 'Find a stylist'],
      },
      {
        q: 'What can a stylist see, and how do I stop sharing?',
        a: 'Only your brief until they accept. While a consultation is active they can also see your looks, purchases and wishlist, never the styling notes you wrote yourself, and never your email address. Choose “Stop sharing” on that stylist in your Look Book’s Styling advice tab and it stops at once. Their notes stay with you; use “Save to my notes” to keep a copy that stays even if they leave.',
        link: ['/look-book?tab=advice', 'Your stylists'],
      },
      {
        q: 'Does it cost anything? Who are the stylists?',
        a: 'Asking costs nothing on Fits Me Right, and we take no payment or commission. Each stylist says on their profile whether they charge and how; any fee is arranged between you and them, outside the site. Stylists are independent people who applied and whose profile we read before listing it. We can’t check qualifications, so read their profile and website and decide for yourself. If a stylist behaves badly, write to us.',
        link: ['/terms', 'Terms: Stylists'],
      },
      {
        q: 'I’m a stylist. How do I join?',
        a: 'Create an account, then fill in your profile on the For stylists page: who and which body types you dress, your specialties, and a note on pricing in your own words. We read every application, usually within a few days, and email you when it’s live. You can stop taking new clients or delete your profile at any time.',
        link: ['/stylist', 'For stylists'],
      },
    ],
  },
  {
    title: 'Privacy and cookies',
    items: [
      {
        q: 'Do you use cookies?',
        a: 'Not for analytics or advertising. We keep a few things in your browser so the site works (your wishlist, shopping bag, recently viewed pieces, Look Book, saved profiles and your cookie choice). If we ever add analytics or advertising cookies, they stay off unless you allow them.',
        link: ['/privacy', 'Read the privacy page'],
      },
      {
        q: 'How do I change my cookie choice?',
        cookieButton: true,
      },
    ],
  },
  ...(EMAILS_OPEN ? [{
    title: 'Our emails',
    items: [
      { q: 'How do I get or stop promotional emails?', a: 'Sign up at the bottom of any page, then press Confirm in the email we send. To stop, use the Unsubscribe link at the bottom of any of them. We’ll still email you about an order or your account.' },
    ],
  }] : []),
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
