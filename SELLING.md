# Turning on orders, card payments and promotional emails

Everything here is built and **switched off**. Shoppers see no sign of it until every step for that service is done.

## How an order works

1. A shopper fills their shopping bag, chooses **Ask us to buy it for you**, and gives sizes and an address. They pay nothing.
2. You get an email. On `/owner/orders` you check each piece on its store's site and send a quote: each price, the stores' delivery charges, sales tax, your service fee, when it should arrive, and how returns work.
3. The shopper reads the quote and pays by card on Stripe's page, or cancels. A quote lasts 3 days.
4. Only once the order says **To buy**, you buy the pieces at each store and give the store the **shopper's** address. The stores ship. You never do.
5. You mark it bought, paste in the stores' tracking, and mark it delivered. The shopper is emailed when it is bought and when tracking is added.

Refunds are made in Stripe (find the payment, press Refund). The order updates and the shopper is emailed.

## Before you take a single order

These need people, not code:

- [ ] **A lawyer** reads the "Orders" and "Promotional emails" sections of the Terms (in `01-Site-Code/src/data/legalPages.js`) and the Privacy Policy.
- [ ] **An accountant** says whether you must collect sales tax on these orders, and on the service fee, and whether you need a California seller's permit.
- [ ] You decide your **service fee**, and what happens to it when something is returned.
- [ ] You check that the stores you use **allow buying for someone else**. Some don't.

## Turn on orders and payments

Do this first with Stripe's **test mode**, where no real money moves. Only you should do the Stripe and Heroku steps: never put these keys in this repo, an email or a chat.

1. Account and order emails must already work (`SMTP_URL`, `MAIL_FROM` on Heroku) and `OWNER_EMAILS` must hold your sign-in email. Then prove the address is yours, once: on the sign-in page choose **Forgotten your password?** and use the link we email you. The owner pages, stylists included, stay locked until you do, so a stranger can't sign up as you.
2. Open a Stripe account for the corporation. In test mode, copy the **secret key** (`sk_test_...`).
3. In Stripe, add a webhook endpoint: this server's address followed by `/api/stripe/webhook`, with these events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`. Copy its **signing secret** (`whsec_...`).
4. In Heroku, Settings, Config Vars, set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `ORDERS_ENABLED` = `true`.
5. In `01-Site-Code/src/data/services.js` set `ORDERS_OPEN = true` and publish to the **private preview** only.
6. Place a pretend order from request to refund, paying with Stripe's test card `4242 4242 4242 4242`. The owner page says "test mode" throughout. Then do one more with the webhook switched off in Stripe: the payment should still show up when you open the order.
7. When that all works, finish or cancel every pretend order, make a second webhook in Stripe's **live** mode, swap both keys on Heroku for the live ones, and publish.

To stop taking orders at once, set `ORDERS_ENABLED` to `false`. Heroku restarts and closes any payment page still open. Existing orders stay visible and refunds still work.

## Turn on promotional emails

1. Get a postal address you are happy to show. **US law requires one in every promotional email.** A PO box is fine, and keeps your home address private.
2. In Heroku set `MAIL_POSTAL_ADDRESS`, `API_URL` (this server's `https://` address) and `MAILING_ENABLED` = `true`.
3. In `01-Site-Code/src/data/services.js` set `EMAILS_OPEN = true` and publish. A sign-up box appears at the bottom of every page.
4. Write emails on `/owner/emails`. Send yourself a test first.

People join only after pressing Confirm in an email, and can leave with one click. Google Workspace limits how many emails a mailbox sends in a day, so at most 400 go out in 24 hours (`MAIL_DAILY_LIMIT`) and the rest follow. For a list of thousands, use a proper mailing service instead.
