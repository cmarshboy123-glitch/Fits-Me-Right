import { ORDERS_OPEN } from '../data/services'

const stepTitles = {
  gender: 'Choose your collection',
  'body-type': 'Body type',
  price: 'Set your budget',
  'shirt-size': 'Shirt size',
  'pants-size': 'Pants size',
  'dress-code': 'Occasion',
  'save-profile': 'Save your profile',
  results: 'Your matches',
}

const DEFAULT_TITLE = 'Fits Me Right — Your Fashion Concierge'
const DEFAULT_DESCRIPTION = 'Fits Me Right is your fashion concierge — search clothing, shoes, and accessories across dozens of stores and brands by style, body type, price, and fit, then shop the exact item at the retailer.'

// [pattern, title, description, keepOutOfSearch]
const routes = [
  [/^\/$/, DEFAULT_TITLE, DEFAULT_DESCRIPTION],
  [/^\/shop\b/, 'Shop the Marketplace', 'Search clothing, shoes, jewelry and accessories across dozens of stores at once, filtered by body type, size, color, price and brand.'],
  [/^\/concierge\b/, 'Consult the Fashion Guru', 'Our concierge service: work out the fashion profile you want and see real pieces from our stores.'],
  [/^\/body-type\b/, 'Shop by Body Type', 'Choose your body type and see real pieces from our stores, picked to follow our Fit Guide’s suggestions.'],
  [/^\/fit-guide\b/, 'Fit Guide — Styling Tips by Body Type', 'Short, sourced styling suggestions for six women’s and six men’s body types, each with shortcuts into the shop.'],
  [/^\/fast\b/,'Need It Fast — Same-Day Delivery & Pickup', 'Need a tuxedo, suit or dress today? See same-day delivery through DoorDash, store pickup, and what is realistic for your deadline.'],
  [/^\/cobbler-corner\b/, 'Cobbler Corner — Shoes', 'Compare sneakers, boots, sandals, heels and more across leading retailers, then step directly into the store.'],
  [/^\/just-jewels\b/, 'Just Jewels — Jewelry & Accessories', 'Necklaces, earrings, rings, bracelets, bags, belts and the small details that make an outfit yours, from stores across the market.'],
  [/^\/thrifty-shopper\b/, 'Thrift & Vintage', 'One-of-one vintage and resale pieces from real independent sellers, with real prices and photos.'],
  [/^\/thrift-corner\b/, 'Sell Your Clothes', 'Clear your closet and give your clothes a second life: where to sell clothing online, and five simple steps from closet to sold.'],
  [/^\/creative-corner\b/, 'Creative Corner', 'A directory and editorial spotlight for independent fashion designers and the ideas shaping what we wear next.'],
  [/^\/wishlist\b/, 'Your Wishlist', DEFAULT_DESCRIPTION, true],
  [/^\/bag\b/, 'Your Shopping Bag', DEFAULT_DESCRIPTION, true],
  [/^\/recently-viewed\b/, 'Recently Viewed', DEFAULT_DESCRIPTION, true],
  [/^\/piece\//, 'A Shared Piece', DEFAULT_DESCRIPTION, true],
  [/^\/look-book\b/, 'Your Look Book', DEFAULT_DESCRIPTION, true],
  [/^\/match\b/, 'Find My Match', 'Describe the exact piece you want and we rank the closest real products in the marketplace, with a match score and what differs.'],
  [/^\/profiles\b/, 'Style Profiles', DEFAULT_DESCRIPTION, true],
  [/^\/sign-in\b/, 'Sign In', DEFAULT_DESCRIPTION, true],
  [/^\/sign-up\b/, 'Create an Account', DEFAULT_DESCRIPTION, true],
  [/^\/forgot-password\b/, 'Reset Your Password', DEFAULT_DESCRIPTION, true],
  [/^\/reset-password\b/, 'Choose a New Password', DEFAULT_DESCRIPTION, true],
  [/^\/account\b/, 'Your Account', DEFAULT_DESCRIPTION, true],
  [/^\/orders\b/, 'Your Orders', DEFAULT_DESCRIPTION, true],
  [/^\/owner\b/, 'Owner', DEFAULT_DESCRIPTION, true],
  [/^\/email\b/, 'Our Emails', DEFAULT_DESCRIPTION, true],
  [/^\/app\b/, 'Get the FMR App', 'Add Fits Me Right to your home screen: it opens full screen like an app, free, with nothing to download from an app store.'],
  [/^\/my-items\b/, 'My Items', 'Your wishlist, shopping bag, looks, purchase history and styling advice in one place.'],
  [/^\/about\b/, 'Our Fit Promise', 'Fits Me Right is an independent discovery experience. Here is how we search, how we link out, and what we promise.'],
  [/^\/privacy\b/, 'Privacy', 'The Fits Me Right privacy policy: what information we collect, how we use it, and your choices.'],
  [/^\/terms\b/, 'Terms of Use', 'The ground rules for using Fits Me Right, an independent clothing discovery site.'],
  [/^\/disclosures\b/, 'How Our Listings Work', 'Where our products come from, how current the prices are, and what Fits Me Right does and doesn’t earn.'],
  [/^\/help\b/,'Help & FAQs', 'Answers to common questions about Fits Me Right, prices, sizes, links, saved items and cookies.'],
  [/^\/contact\b/, 'Contact Us', 'How to reach Fits Me Right about a price, a link, finding something, fit questions or privacy.'],
  [/^\/delivery-returns\b/, 'Delivery & Returns', ORDERS_OPEN ? 'The stores send every piece themselves. Here is who handles delivery, returns and sizing, and where to look.' : 'Fits Me Right never sells or ships anything. Here is who handles delivery, returns and sizing, and where to look.'],
  [/^\/accessibility\b/, 'Accessibility', 'What we have done to make Fits Me Right easy to use, what we have not done, and how to tell us what is not working.'],
  [/^\/admin\b/, 'Catalog Manager', DEFAULT_DESCRIPTION, true],
]

const styleStepPattern = /^\/style\/([\w-]+)/

export function getPageMeta(pathname) {
  for (const [pattern, title, description, noindex] of routes) {
    if (pattern.test(pathname)) {
      return { title: title === DEFAULT_TITLE ? title : `${title} | Fits Me Right`, description, noindex: Boolean(noindex) }
    }
  }

  const step = pathname.match(styleStepPattern)
  if (step) {
    return { title: `${stepTitles[step[1]] || 'Style Edit'} — Style Edit | Fits Me Right`, description: DEFAULT_DESCRIPTION, noindex: step[1] !== 'gender' }
  }

  return { title: 'Page Not Found | Fits Me Right', description: DEFAULT_DESCRIPTION, noindex: true }
}

export function getPageTitle(pathname) {
  return getPageMeta(pathname).title
}
