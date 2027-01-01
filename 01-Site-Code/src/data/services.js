// The two services that are built but SWITCHED OFF until the owner is ready (steps in SELLING.md at the top of the repo).
// Turning one on here shows its buttons and changes the Terms, Help and other wording to match. The server has its own
// switches (ORDERS_ENABLED, MAILING_ENABLED); both sides must be on, so nothing half-opens by accident.
export const ORDERS_OPEN = false
export const EMAILS_OPEN = false

// Shop by body type works either way. Off: the page uses our own matching. On: an AI would choose among the same pieces,
// which also needs the server side (built on the preview branch only, never switched on). Never turn this on without the
// owner's OK, and never let it show anything from outside the site's stores (owner's rule).
export const AI_PICKS_OPEN = false

// The concierge service: a chat with the AI Fashion Guru (/concierge). Off: no links to it, and the page says it isn't
// open yet. The server also needs FASHION_GURU_ENABLED and a key (steps in 03-Server-Code/README.md).
export const GURU_OPEN = false

// What each step of an order is called, for the shopper.
export const ORDER_STATUS = {
  requested: ['Waiting for your quote', 'We’re checking your pieces with the stores. You haven’t paid anything.'],
  quoted: ['Your quote is ready', 'Look it over, then pay by card if you’re happy with it. If not, cancel and owe nothing.'],
  paid: ['Paid', 'Thank you. We’re buying your pieces from the stores.'],
  placed: ['Bought', 'We’ve bought your pieces. Each store sends its own straight to you.'],
  sent: ['On its way', 'The stores have sent your pieces. Tracking is below.'],
  completed: ['Delivered', 'This order is finished.'],
  cancelled: ['Cancelled', 'You cancelled this request. You weren’t charged.'],
  declined: ['Not possible this time', 'We couldn’t buy these pieces for you. You weren’t charged.'],
  refunded: ['Refunded', 'Your payment was refunded to your card.'],
}
