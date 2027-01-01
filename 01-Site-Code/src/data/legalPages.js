// Policy pages. The Privacy page shows only the owner's own policy (privacyPolicy.js), at the owner's request
// (December 27, 2026); the plain-language description of how the site works that used to follow it is in git history.
// The Terms and "How our listings work" pages below describe how the site actually works; update them when that changes.
// Any analytics or advertising code must also check the visitor's consent (src/utils/consent.js) before it runs.

import { AFFILIATES_ACTIVE } from '../utils/affiliate'
import { AI_PICKS_OPEN, EMAILS_OPEN, GURU_OPEN, ORDERS_OPEN } from './services'
import { BUSINESS_TYPE, LEGAL_NAME, POLICY_EFFECTIVE, POLICY_UPDATED, policySections } from './privacyPolicy'

export const LEGAL_UPDATED = 'December 26, 2026'
export const CONTACT_EMAIL = 'hello@fitsmeright.com'
// Name shown in the footer's copyright line on every page; empty shows "Fits Me Right". The Terms and Privacy
// pages name the owner through LEGAL_NAME in privacyPolicy.js instead.
export const OPERATOR_NAME = ''

export const legalPages = {
  privacy: {
    eyebrow: 'Privacy',
    title: 'Privacy Policy',
    effective: POLICY_EFFECTIVE,
    updated: POLICY_UPDATED,
    policy: policySections,
  },

  terms: {
    eyebrow: 'Terms of use',
    title: 'The ground rules.',
    updated: 'December 31, 2026',
    intro: 'These terms cover your use of Fits Me Right. By using the site you agree to them; if you don’t agree, please don’t use it.',
    sections: [
      {
        h: 'What Fits Me Right is',
        p: [`Fits Me Right is an independent site for discovering clothing. ${ORDERS_OPEN ? 'Every item links to the store that sells it. If you buy there yourself, that purchase is between you and that store. You can also ask us to buy pieces for you (see Orders below).' : 'We don’t sell products, take orders or process payments. Every item links to the store that sells it, and any purchase is between you and that store.'} Your shopping bag is a list that sorts the pieces you pick by store so you can check out on each store’s own site; putting something in it isn’t an order and doesn’t reserve it.`],
      },
      // A plain draft of what the order pages do. The owner's lawyer should read it before ORDERS_OPEN is turned on.
      ...(ORDERS_OPEN ? [{
        h: 'Orders',
        p: ['You can ask us to buy pieces from stores for you. Asking is free and isn’t an order. We check the pieces and send you a quote that lists each price, the stores’ delivery charges, sales tax, our service fee, when the stores expect the pieces to arrive, and how returns and refunds work for that order. A quote is good for three days. You can cancel, and owe nothing, at any time before you pay.',
          'When you accept a quote and pay, you are asking us to buy those pieces, in the sizes shown, for delivery to the address you gave. Check them carefully first. Payments are handled by Stripe; we don’t see or keep your card number. If we can’t buy a piece after you have paid, we will refund what you paid for it.',
          'Each store sends its own pieces straight to you. We don’t hold or ship anything, and arrival dates are the stores’ estimates. To buy for you we give each store your name, address and, if you gave it, phone number. Tell us straight away if something is missing, damaged or wrong and we will take it up with the store. Nothing here limits refund or other rights the law gives you.'],
      }] : []),
      ...(EMAILS_OPEN ? [{
        h: 'Promotional emails',
        p: ['We send these only if you sign up and confirm. Every one has an unsubscribe link. Unsubscribing doesn’t stop emails about an order or your account.'],
      }] : []),
      {
        h: 'Who runs Fits Me Right',
        p: [`Fits Me Right is operated by ${LEGAL_NAME}, ${BUSINESS_TYPE}. You can reach us at ${CONTACT_EMAIL}.`],
      },
      {
        h: 'We are not the stores',
        p: ['We are not affiliated with, endorsed by or sponsored by the retailers or brands shown. Their names, logos and trademarks belong to them and appear only to show where an item is sold. Product photos and descriptions belong to the retailers.'],
      },
      {
        h: 'Your account',
        p: ['You don’t need an account to use Fits Me Right. If you create one, please use an email address you can read and a password you don’t use anywhere else, and keep it to yourself; you’re responsible for what happens under your account. Tell us at the address below if you think someone else has used it. Your Look Book is your own writing and stays yours; we keep it (and your wishlist) only so you can see it when you sign in, and we don’t publish or share it.',
          'You can delete your account at any time from your account page. We may suspend or remove an account that is used to attack or overload the site. We try to keep your saved Look Book safe, but please keep your own copy of anything you can’t afford to lose.'],
      },
      {
        h: 'Stylists',
        p: ['Stylists listed on Fits Me Right are independent. They are not our employees or agents, and we don’t pay them or take a share of anything they charge. We read each profile before listing it, but we don’t check qualifications, and a stylist’s advice is their own opinion, not ours. Consultations are free on Fits Me Right; if a stylist charges, any arrangement and payment is between you and them, outside the site, and we can’t help with refunds or disputes about it.',
          'If you are a stylist: describe only experience you really have, and don’t use another person’s or brand’s name, photos or work. Use what a shopper shares with you only to advise them during the consultation; don’t copy it, keep it elsewhere, contact them outside the site unless they ask, or pressure them to pay. Suggest pieces honestly, and don’t present a paid partnership with a store or brand as neutral advice. We may pause or remove a profile at any time, for example if shoppers report a problem; pausing ends its open consultations.',
          'If you are a shopper: be respectful, and share only what you’re comfortable sharing. Tell us at the address below if a stylist behaves badly.'],
      },
      {
        h: 'Prices, sizes and availability can change',
        p: ['Prices, sizes, colors and stock are snapshots taken at the date or time shown and can change without notice. The store’s own page always has the final price, size availability, shipping and return terms, so check there before you buy. We work hard to be accurate, but we can’t promise every listing is current or error-free.'],
      },
      {
        h: 'Style and fit suggestions',
        p: ['The Fit Guide, body-type options and recommendations are general styling suggestions drawn from published sources. They are opinions, not professional advice, and they won’t suit everybody. Sizing varies by brand, so always check a store’s own size chart.', ...(AI_PICKS_OPEN ? ['On Shop by body type, an AI chooses among pieces already on our site. It can make mistakes, so treat its picks as ideas.'] : [])],
      },
      {
        h: 'Delivery information',
        p: ['The “Need it fast” page points to same-day and pickup options offered by other companies. We don’t deliver anything ourselves, and what is available depends on your address and the store.'],
      },
      {
        h: 'Copyright',
        p: [`© ${new Date().getFullYear()} ${LEGAL_NAME}. All rights reserved. The site’s own text, design, code, and the way its catalog is organized and presented belong to Fits Me Right. You’re welcome to link to any page, and to quote a short excerpt with a link back, but please don’t copy or republish the site’s content in bulk without asking.`,
          'Product names, photos, prices and brand logos belong to the stores and brands that own them, and appear here only to show where an item is sold. The sources named in the Fit Guide belong to their authors. If you believe something on this site infringes your copyright, write to us at the address below and we will look into it promptly.'],
      },
      {
        h: 'Using the site fairly',
        list: [
          'Don’t copy or scrape the site’s catalog or content in bulk, or reuse our text, design or data commercially without asking.',
          'Don’t try to disrupt the site, overload it, or reach areas that aren’t meant for visitors.',
          'Don’t use automated tools to run large numbers of searches, which use up a shared monthly allowance.',
        ],
      },
      {
        h: 'Links to other sites',
        p: ['We link to sites we don’t control and aren’t responsible for their content, products, prices or policies.'],
      },
      {
        h: 'No warranty, and limits on our responsibility',
        p: ['The site is provided “as is” and “as available,” without promises about accuracy, availability or fitness for a particular purpose. To the fullest extent the law allows, Fits Me Right isn’t responsible for losses that result from using the site or relying on what is on it, including purchases made from other companies. Nothing here takes away rights you have under the law that can’t be waived.'],
      },
      {
        h: 'Changes',
        p: ['We may update these terms and the site from time to time. The date at the top shows when this page last changed, and continuing to use the site means you accept the current version.'],
      },
    ],
  },

  disclosures: {
    eyebrow: 'How our listings work',
    title: 'What you’re looking at.',
    intro: 'A few plain facts about where the products come from, how current they are, and what we do and don’t earn. We’d rather you know.',
    sections: [
      AFFILIATES_ACTIVE ? {
        h: 'How we earn money',
        p: ['Some links to stores are affiliate links. If you click one and then buy, the store may pay Fits Me Right a commission. It costs you nothing extra and doesn’t change the price you pay. Affiliate links are marked “Affiliate link: we may earn a commission” on the card, and carry a “sponsored” tag that search engines can read.',
          'Stores don’t pay to be listed or to rank higher, and a commission never changes which items we show or in what order. Stores that don’t have an affiliate program with us are listed exactly the same way.',
          'A link only counts as an affiliate link if you allowed “Advertising and affiliate” in your cookie choices; otherwise it takes you straight to the store and we earn nothing from it.'],
      } : {
        h: ORDERS_OPEN ? 'How we earn money' : 'We don’t earn money from your clicks or purchases',
        p: [ORDERS_OPEN ? 'If you ask us to buy pieces for you, we charge a service fee, which your quote shows before you pay. We earn nothing when you click a link or buy from a store yourself, and no store pays to be listed or ranked higher.' : 'Today Fits Me Right earns nothing when you click a link or buy something, and no store pays to be listed or ranked higher. If that ever changes, for example by adding affiliate links, we will mark those links clearly and update this page before it does.'],
      },
      {
        h: 'Where the products come from',
        p: ['About three in four listings are real products collected from stores’ own public product pages and product feeds: the item name, price, color, photo and the link to the exact product page. A smaller number were checked by hand against the store’s site.',
          'The rest, roughly one in four, are sample listings. They show a drawn illustration instead of a photo, the name and price are examples of what that store typically sells, and the card button says “Search at” the store. They are not a specific item we know is in stock, and they open the store’s search so you can find the real thing. Sample listings are hidden by default; the shop offers them when a search finds few real items, and you can turn them on in its filters. Stores such as Bergdorf Goodman that don’t allow automated reading of their site are listed as a place to search, without products from them.'],
      },
      {
        h: 'Dates and prices',
        p: ['On a real listing, the price is a snapshot taken on the date shown on the card (“price as of” a date), not a live price. Where a card or your shopping bag shows a time instead (“checked 9:41 PM”), the price came straight from the store at that time. On a sample listing (when you choose to show them) the price is labeled “example price,” because it is a typical price rather than one we read from the store. Stores change prices and sell out of sizes without telling us, so the store’s page decides the final price and what’s in stock. We refresh the catalog from time to time, but not minute by minute.'],
      },
      {
        h: 'What “View at” and “Search at” mean',
        p: ['“View at” means the link goes to that item’s own page at the store, and that we read the price and photo from the store on the date shown (each card says when the item page was checked). “Search at” means we haven’t confirmed an exact page yet, so the link opens that store’s search for the item instead.'],
      },
      {
        h: 'Photos',
        p: ['Product photos are loaded from the retailers’ own websites. If a store removes a photo, we show our own illustration in its place.'],
      },
      {
        h: 'Body types, sizes and fit',
        p: ['Stores don’t publish which body type an item suits, so for most body types the shop’s filter puts the shapes our Fit Guide suggests first and leaves out pieces labeled for another height or size range. Plus and Big & Tall show clothes the store lists in larger sizes. Sizes are the ones the store listed on the date shown; some listings have none. Use the Fit Guide for ideas, and the store’s size chart for fit.', AI_PICKS_OPEN ? 'Shop by body type looks for the clothes the Fit Guide suggests, then an AI (Claude, made by Anthropic) chooses among the pieces we found. It reads the listing’s words, not photos, and can only choose pieces already on our site. It is sent the body type you chose, the Fit Guide’s tips and the listings we found, but not your name, email or account.' : 'Shop by body type looks for the clothes the Fit Guide suggests in our listings’ names, colors and categories.', ...(GURU_OPEN ? ['The Fashion Guru is an AI (Claude, made by Anthropic), not a person or a qualified adviser. It is sent your answers on the form and your messages, but not your name, email or account, and we don’t save the conversation. It suggests kinds of clothes without seeing our listings; we then search those listings for its ideas, so every piece shown is from a store on this site.'] : [])],
      },
      {
        h: 'The Fit Guide',
        p: ['The Fit Guide summarizes published styling advice, names its sources, and says where they disagree. It is opinion, not science. Some of the guides are several years old.'],
      },
      {
        h: 'Spotted a mistake?',
        p: ['Tell us about a broken link, a wrong price or an item that’s no longer sold, and we’ll fix it.'],
      },
    ],
  },
}
