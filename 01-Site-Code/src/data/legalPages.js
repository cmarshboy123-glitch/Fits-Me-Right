// Plain-language policy pages. Every statement here describes how the site actually works today
// (optional accounts for the Look Book, optional stylist consultations, no analytics, no advertising cookies, a few items kept in the browser
// with a cookie consent choice, live web search through SerpApi, reset emails through our email provider); if the code changes in any of those ways, update
// this file in the same change. Any analytics or advertising code must also check the visitor's
// consent (src/utils/consent.js) before it runs.

import { AFFILIATES_ACTIVE } from '../utils/affiliate'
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
    detailTitle: 'How the website works today, in plain words.',
    intro: 'Fits Me Right is a place to find clothes. You don’t need an account (it’s optional), we don’t run ads, and we don’t sell information about you. Here is exactly what happens to your information.',
    sections: [
      {
        h: 'The short version',
        list: [
          'Accounts are optional. Everything works without one. If you create one, we keep your email address, a scrambled form (hash) of your password, and a copy of your Look Book and wishlist. If you use our stylists, we also keep your requests and their notes to you; if you are a stylist, your profile. Nothing else.',
          'Your Look Book is shared with a stylist only if you ask that stylist for help, tick the box agreeing to share, and they accept; and only until you stop sharing.',
          'No advertising, no tracking pixels, and no analytics tools on the site today.',
          'If we ever add analytics or advertising cookies, they stay switched off until you allow them.',
          'A few small items are kept in your own browser so the site works (your saved items, your sign-in if you have an account, and your cookie choice). They are listed below.',
          'We don’t sell or rent information about you.',
        ],
      },
      {
        h: 'Cookies and similar storage',
        p: ['Websites remember things in your browser in two main ways: cookies, and a similar feature called browser storage. Fits Me Right uses browser storage, not cookies, for the items below. Our cookie banner and cookie settings cover both, and you choose what is allowed.'],
        list: [
          'Strictly necessary (always on): your wishlist, shopping bag, recently viewed pieces, Look Book and saved style profiles, so the features you use keep working between visits; if you sign in, a sign-in key that keeps you signed in on this device (sent only to our own server, to show it’s you); and a note of your cookie choice, so we don’t ask you again on every page. These stay on this device until you clear them or sign out. Apart from the sign-in key, and your Look Book and wishlist when you’re signed in (see below), they are never sent to us.',
          'One-time update note (always on, for the current visit only): lets the site refresh itself once after we publish an update.',
          'Analytics (off): none in use today. If we add a tool that counts visits, it stays off unless you allow it.',
          AFFILIATES_ACTIVE
            ? 'Advertising and affiliate (off unless you allow it): if you allow it, clicking a link to a store that has an affiliate program with us goes through that program’s network, which sets its own cookie so the store can credit us if you buy (see Affiliate links above). If you don’t allow it, or haven’t chosen, store links go straight to the store and no affiliate cookie is set. We use no advertising cookies.'
            : 'Advertising and affiliate (off): none in use today. If we connect affiliate programs, whose links can set cookies when you click through to a store, they are covered here and by the Affiliate links section above.',
        ],
      },
      {
        h: 'What stays on your own device',
        p: ['Your wishlist, your Look Book (the looks you create, the purchases you record, the styling advice you save, and the notes, sizes, prices and ratings you type into them) and any saved style profiles (the name you give a profile, plus the choices in it) are kept in your browser’s storage on this device. So is your shopping bag (the pieces you plan to buy, with the size you choose or type and the quantity); it always stays on this device only, is never sent to us and isn’t copied to your account. The same goes for your recently viewed list: the last 24 pieces you opened, which you can clear from that page and which is also cleared when you sign out unless you choose to keep things on the device. If you’re not signed in, none of it is sent to us, so we can’t see it and can’t recover it; clearing your browser data, or using another device, clears it. If you are signed in, your Look Book and wishlist are also kept on your account, as described below. Your style profiles always stay on this device only.',
          'When you share a piece or a look, your device’s own share menu opens, or the link is copied for you to paste. We aren’t told that you shared it or who with. The link holds only the piece’s number, and a shared look lists its pieces, not your notes, sizes or ratings.',
          'The site also keeps a one-time note in your browser for the current visit, so it can refresh itself once after we publish an update.'],
      },
      {
        h: 'The FMR app',
        p: ['“Get the FMR app” adds this website to your phone’s or computer’s home screen so it opens in its own window. It is the same site, not a separate app from an app store: it collects nothing extra and works exactly as described on this page. Your browser handles the install, and we aren’t told about it. On iPhone and iPad the app keeps its own copy of your saved items, separate from Safari, until you sign in or remove the app.'],
      },
      {
        h: 'If you create an account',
        p: ['An account is optional. It lets your Look Book and wishlist follow you to other devices. When you create one, our server (hosted on Heroku, with its database) keeps:',
          'Your email address, which is how you sign in and where we send password reset links. We don’t send marketing emails and don’t share your address. A scrambled form (a salted hash) of your password. We never store the password itself and can’t see or recover it. A copy of your Look Book (your looks, purchases and styling advice, exactly as you typed them) and of your wishlist (for each saved item: its name, store, price and date, photo and link), saved each time you change them while signed in. A record of each device you’re signed in on (a scrambled form of its sign-in key and when it expires, after 30 days), and of any password reset links you ask for (a scrambled form of the link’s key and when it expires, after an hour).',
          'Password reset emails are sent through our email provider, which handles your email address and the message to deliver it. Signing in, signing up and reset requests are limited by IP address for a short time to stop password guessing; those counts are kept only in our server’s memory and are not stored.',
          'You can change your password from your account page, and sign out at any time (which also clears your Look Book and wishlist from that device unless you choose to keep them). You can delete your account from your account page: this permanently removes your email address, password hash, sign-in records, reset links, the copy of your Look Book and wishlist, your consultations with stylists (with their notes to you) and any stylist profile from our database straight away (ordinary database backups held by our host roll over on their own schedule).'],
      },
      {
        h: 'Stylists and consultations',
        p: ['Stylists on Fits Me Right are independent people with an account who have applied to help shoppers, and whose profile we have read and approved. Using a stylist is optional.',
          'If you ask a stylist for help, our server keeps your request: the brief you write (the name you want to be called, and anything you choose to add about who you shop for, your body type, sizes, likes and dislikes, budget, occasion and what you’d like help with), which stylist you asked, and when. The stylist gets an email that you asked and can read your brief. Your body type and sizes are things you choose to tell them; leave them out if you prefer. Your email address is never shown to a stylist.',
          'Only if the stylist accepts, and only while the consultation is active, can they see the copy of your Look Book kept on your account: your looks, purchases and wishlist, with the notes, sizes and ratings in them. They never see the styling advice you wrote yourself. You can stop sharing at any time from the Styling advice tab of your Look Book (or delete your account); it stops at once. After it ends the stylist can still see your brief and the notes they wrote you, but not your Look Book. We ask stylists not to copy or keep your details elsewhere, but we can’t control what someone has already seen.',
          'Notes a stylist writes you (their advice, and any pieces they suggest from our catalogue) are kept on our server with your consultation, and we email you when one arrives, when a request is accepted or declined, and when a consultation is ended. If you save a note to your own notes, that copy is part of your Look Book. If the stylist deletes their profile or account, their notes to you are deleted too, except copies you saved.',
          'If you apply as a stylist, we keep the profile you write (name, introduction, who and which body types you dress, specialties, location, website and pricing note) and its review status. Once approved, everything in it except your email address is shown publicly on the stylists pages. We email you when a shopper asks for help, when they end a consultation, and when we approve, pause or decline your profile; the site owner gets an email when you apply. You can edit your profile, or delete it from your account page, at any time.',
          'Fits Me Right takes no payment for consultations. If a stylist charges, that is arranged directly between you and them, outside the site.'],
      },
      {
        h: 'What our servers receive',
        p: ['Like any website, the companies that host Fits Me Right receive the standard details of each request: your IP address, your browser and device type, and which page or file was requested. Our website is hosted by Kinsta and our product data comes from a server hosted on Heroku. They may keep ordinary server logs for security and to keep things running. We don’t use those logs to build profiles of visitors.'],
      },
      {
        h: 'What you search for',
        p: ['Searching the catalog happens in your browser, against product data the page has already downloaded. Those searches are not sent to us. The Find my match tool works the same way: what you type into it is compared with products in your browser and is not sent to us, and its copyable AI prompt is just text built on your device.',
          'If you search for something the catalog doesn’t cover well, the site may run a live web search. When it does, the words you typed are sent to our server, which asks SerpApi (a search-results service) for Google Shopping results. We keep a copy of those words and the results so repeat searches are quick, and refresh it after about a week. We don’t attach your name or any account to it. Please don’t type personal details into the search box.'],
      },
      {
        h: 'Other companies you meet along the way',
        list: [
          'Product photos load straight from the retailers’ own servers (and thumbnails in live web results from Google’s), so they can see your IP address and browser. Your browser is asked not to tell them which page you were on.',
          'When pieces show in your shopping bag, wishlist or recently viewed list, or on a shared piece’s page, your browser asks each store whose site allows it for their current price, sizes and stock, straight from that store’s site. The store sees your IP address and browser, as with a photo; no cookies are sent, your browser is asked not to say which page you were on, and nothing about it reaches us. If you choose sizes, “Check out at” opens that store’s own checkout with those pieces in it, and from then on you’re on the store’s site.',
          'When you click through to a store, Google Shopping, DoorDash, Google Maps or any other site, you leave Fits Me Right and that site’s own privacy policy applies. We don’t handle payments and never see your card details.',
        ],
      },
      ...(AFFILIATES_ACTIVE ? [{
        h: 'Affiliate links',
        p: ['Some store links are affiliate links and go through an affiliate network on the way to the store. The network and the store may set their own cookies on your browser to record that you came from Fits Me Right, so they can credit us if you buy. We don’t receive your name, your card details or what else you bought, only that a sale happened and its amount. Their privacy policies apply once you click.', 'This happens only if you allowed “Advertising and affiliate” in your cookie choices. Otherwise the same link goes straight to the store without the network, and you can change your choice any time with “Cookie settings” at the bottom of every page.'],
      }] : []),
      {
        h: 'Children',
        p: ['Fits Me Right isn’t aimed at children under 13, and we don’t knowingly collect personal information from them. The site lists children’s clothing for parents and guardians to shop.'],
      },
      {
        h: 'Your choices',
        p: ['You can clear your wishlist, shopping bag, recently viewed list, Look Book and profiles at any time from the site, or by clearing your browser’s site data. If you have an account, you can delete it, and the copy of your Look Book and wishlist we keep, from your account page. You can stop sharing with a stylist from your Look Book, and delete a stylist profile from your account page. You can change your cookie choice whenever you like with “Cookie settings” at the bottom of every page. To ask a question about this page, write to us at the address below.'],
      },
      {
        h: 'If this changes',
        p: ['If we add analytics, advertising, or anything else that changes what is described here, we will update this page first and change the date at the top.'],
      },
    ],
  },

  terms: {
    eyebrow: 'Terms of use',
    title: 'The ground rules.',
    updated: 'December 26, 2026',
    intro: 'These terms cover your use of Fits Me Right. By using the site you agree to them; if you don’t agree, please don’t use it.',
    sections: [
      {
        h: 'What Fits Me Right is',
        p: ['Fits Me Right is an independent site for discovering clothing. We don’t sell products, take orders or process payments. Every item links to the store that sells it, and any purchase is between you and that store. Your shopping bag is a list that sorts the pieces you pick by store so you can check out on each store’s own site; putting something in it isn’t an order and doesn’t reserve it.'],
      },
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
        p: ['The Fit Guide, body-type options and recommendations are general styling suggestions drawn from published sources. They are opinions, not professional advice, and they won’t suit everybody. Sizing varies by brand, so always check a store’s own size chart.'],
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
        h: 'We don’t earn money from your clicks or purchases',
        p: ['Today Fits Me Right earns nothing when you click a link or buy something, and no store pays to be listed or ranked higher. If that ever changes, for example by adding affiliate links, we will mark those links clearly and update this page before it does.'],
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
        p: ['Stores don’t publish which body type an item suits, so for items collected from stores, every body type for that collection is listed and the body-type filter doesn’t narrow them. Sizes are the ones the store listed on the date shown; some listings have none. Use the Fit Guide for ideas, and the store’s size chart for fit.'],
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
