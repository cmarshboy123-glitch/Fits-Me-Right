# Fits Me Right

A responsive fashion-concierge storefront built with React, Vite, Tailwind CSS, and React Router.

## Run locally

```bash
npm install
npm run dev
```

## Catalog architecture

Sample catalog data lives in `src/data/products.json`. UI code consumes it through `src/services/catalogService.js`; replace the service implementation with a vendor API request without changing the page components.

Guided-flow selections live in React Context for the current session. Saved style profiles (`src/context/StyleContext.jsx`) and the wishlist (`src/context/WishlistContext.jsx`) persist to `localStorage` so they survive a refresh — both fail gracefully (no crash, feature just doesn't persist) if storage is unavailable, e.g. private browsing.

## Guided marketplace search

The concierge path moves from gender to body type to price point, then opens the marketplace with those filters already applied. The marketplace adds product search plus collection, body type, store, fashion brand, price, and market filters. Shoppers can continue from there into shirt size, pants size, occasion, and saved preference profiles.

Natural-language searches are parsed into structured intent. For example, `black jeans under $100 size 10` becomes color, category, maximum-price, and size filters rather than a literal phrase match. Marketplace inventory is normalized in `src/data/marketplaceInventory.js`; the same fields can later be returned by retailer or affiliate APIs.

## Real items from store feeds

Reebok, K-Swiss and DC Shoes are also read for shoes only. Adidas, Nike, New Balance, Converse, Vans, Puma and ASICS have no readable product list, so their pairs come from Kith, which sells them: `extraShoes` keeps all of Kith's pairs by the brands in `SNEAKER_BRANDS`, on top of the 500-per-store limit.

AYR (added December 31, 2026) gives its pieces names that don't say what they are ("The Vista") and colors no shopper would type ("Husk"). The builder adds the garment from AYR's own type and description ("The Vista Top"), with the few misleading ones listed in `AYR_EXACT`, and shows a plain color beside AYR's ("Husk (Yellow)", from `AYR_COLORS`, matched by looking at AYR's photos). A piece whose color name isn't known yet is left out until the name is added there. The color, photo and price shown belong together: the color with the lowest price that day.

Plus-size and big & tall stores (added January 1, 2027): BloomChic, Ashley Stewart, Kiyonna, Universal Standard, SWAK Designs, See Rose Go, Superfit Hero, Westport Big & Tall, American Tall, True Classic and Fresh Clean Threads. The builder reads their ways of writing sizes ("26/4X", "1X (14-16)", "2XB", "46"") into the usual ones (`sizeText`, `dressSizes`). Stores that make only one size range are listed in `src/utils/storeCuts.js`: their clothes show under Plus, Big & Tall or Tall and not under the other body types, because the names don't say it. Universal Standard sells sizes 00 to 40 and its S is a US 14-16, so only its dress sizes are shown. Torrid, Lane Bryant, Eloquii, City Chic, DXL and KingSize turn automated visits away or have no open product list, so they can't be added this way; 2tall prices in pounds.

Frye (added December 30, 2026) is read for shoes only, for Cobbler Corner. The builder leaves out its used ("Pre-Loved") pairs, adds the kind of shoe to names that don't say it ("Billy Pull On Boot"), and gives its own color names a plain color (`FRYE_COLORS`). Sorel's site turns automated visits away, so its pairs can't be listed: Cobbler Corner links to its store instead (`brandStores` in `src/pages/CobblerCorner.jsx`).

`public/catalog-extra.json` holds about 24,100 real, in-stock products (real name, price, photo, in-stock sizes and exact product page; last refreshed December 2, 2026) from about 65 clothing stores: those that publish a public product feed (Kith, Everlane, Faherty, Cult Gaia, Frame and others; the list is in `work/build-extra-catalog.mjs`), plus ME+EM, whose product pages are read directly because it has no feed. Only stores that price in US dollars are used. The site adds the items to whatever the API returns (`src/services/catalogService.js`). The file is stored compactly (shared values in tables, one short row per item, about 0.9 MB over the wire), the search code keeps its per-item lookup tables small, and the page header only loads the catalog once someone uses search. Refresh prices and stock with:

```bash
node work/build-extra-catalog.mjs --cap=500
```

Use `--cap=500` (the default of 260 per store gives a much smaller catalog). Item ids come from each product's link, so saved wishlist and bag items survive a refresh. A store whose feed stops answering simply drops out (Nanushka's feed returned 404 on December 2, 2026, so it has no items until it returns). The sizes kept are the ones the store listed in stock that day; the shop's Size filter and Find my match use them, and the Bag asks Shopify-style stores for live sizes and stock (`src/utils/storeVariants.js`).

Retailers don't publish body-type fit or dress codes, so those two fields are assigned generically (every body type for the gender; dress code guessed from the garment). Items from the feed can't be edited in `/admin`, since they aren't in the database.

## Hand-checked tuxedos

`src/data/curatedProducts.js` lists 18 men's tuxedos and tuxedo jackets (Brunello Cucinelli, Prada, Louis Vuitton, Dior, Giorgio Armani, Canali, Corneliani, Tom Ford, Brioni, Ralph Lauren, Suitsupply, Proper Cloth, Todd Snyder, Paul Smith, Jos. A. Bank; Paul Smith is priced in pounds from its UK store because no US price was found, and the card shows £). Each name, US price, photo and product page was read from the brand's own site on 2026-11-10; nothing is estimated. They are merged into the catalog even when the API is down and are shown by `/shop?collection=tuxedos`. Refresh the prices by re-reading each page and updating `verifiedAt`.

The same file also lists 11 Victoria Beckham pieces (dresses, gowns, tops, bags and a shoe) read from her official store on 2026-11-14. Her store showed prices in pounds, so they are shown as £ (a card with `currency: 'GBP'` shows the pound sign, and pound prices are left out of Look Book dollar totals).

Also in that file: 12 Emmy Kasbit pieces (a Nigerian tailoring label; prices in naira, shown with ₦ and never converted), 28 Knanfe pieces including 14 two-piece sets (a Lagos womenswear label, ids from 200401, read from knanfe.com on 2026-12-13; also in naira) and 9 Lumina Eligma pieces (a Vancouver label) sold at Wolf & Badger in US dollars, all read from the stores on 2026-11-23. Products priced in another currency carry `currency` and are formatted by `src/utils/currency.js`.

## Fallback snapshot of the product database

The 429 real items held by the product API (Steve Madden, Dr. Martens and Depop resale finds, a few luxury and high-street pieces) are also saved in `src/data/apiSnapshot.json` and used whenever the API cannot be reached, for example on the private preview (its address is not on the API allow-list) or while the server wakes. Refresh it with `node work/snapshot-api.mjs` after the API data changes.

## Search: one engine for every page

Every search box (Shop, header, Cobbler Corner, Thrift & Vintage, Just Jewels) goes through `searchCatalog()` in `src/utils/searchIntent.js`, so the same words give the same kind of answer everywhere. Rules to keep when you change it:

- **Broad and specific both work.** Exact matches come first. If a specific search has only a few (fewer than 5), the closest other pieces follow and the page says "N exact matches … come first". If nothing matches, it loosens step by step and keeps what the shopper is looking for longest: “purple tuxedo size 9” gives up the size, then the colour, and still shows tuxedos; “pink boots” shows boots in other colours. A price limit is never dropped. It says what it dropped. It never shows an empty page when a looser reading has results.
- **A garment word means that garment.** "Hoodie" lists hoodies, not all knitwear, and "ring" lists rings, not dresses with a ring detail. `src/utils/garment.js` reads what each piece is from its own name; exact garments rank above their relatives (shirts before T-shirts for "white shirt").
- **Spell-correction is cautious.** Only words of 5+ letters, sharing their first letter, and not already a real word anywhere in the catalogue (`registerCatalogWords()`, called when the catalogue loads), a store or brand name, or the built-in fashion and occasion vocabulary (`FASHION_WORDS`). Without this, small pages "corrected" real words into look-alikes ("rugby" to "ruby", "leather" to "heather"). Brands such as "nike" are matched exactly, never as typos ("bike").
- **A product's own name always finds it.** If the typed words are a product's whole name, or appear in order in the name of a piece of the garment searched for, that product goes first even when a word in it (a colour, "shirt jacket") is filed differently by the store and would otherwise be filtered out. Checked by searching 600 random products by name: all 600 come back in the top 24.
- **Prices.** `under`, `over`, `up to`, `or less`, `$50 to $100`, `$1,000` and `$1k` all work; `$80` or `around $80` means within a quarter of it. A dollar limit leaves out pieces priced in other currencies. `cheap` and `expensive` order the matches by price.
- **Sizes.** `size medium`, `xl hoodie`, `jeans size 28` and `28x32` work, and use the same rules as the Size filter (`src/utils/sizes.js`): a waist of 28 also fits a pair listed as 28 × 32. If no match lists the size, the page says the size was dropped.
- **Spellings and names.** Add split words and other names for a brand to `SPELLINGS`, and brands made of everyday words (`free people`) to `KNOWN_BRANDS`, so they never match other pieces word by word.
- **Store and brand names are one unit.** "White Fox", "Rowing Blazers" and "Marine Layer" are recognised whole (names of two or more words with 15+ items, or any joined by a mark like "H&M"; no model numbers), so "fox" or "blazers" is not read as a colour or garment, and that store's pieces rank first. See `brandNames()` and `brandJoined`.
- **Possessives are normalised** ("Levi's", "women's", "kids'") in both the catalogue text and the query.
- **Occasions** ("interview", "party", "wedding guest", "beach vacation") are not product words, so `occasionGroups` points each to the kinds of piece people mean. A piece that literally says the word still ranks first.
- **Same thing, different words.** `SAME_WORDS` makes "high waisted" find "high rise", "crew neck" find "crewneck", "striped" find "stripe" and "ripped" find "distressed". Add a pair there when stores and shoppers write one thing two ways; `synonymGroups` is for words that are only close.
- **Sentences work.** "What should I wear to work" and "dress for my wife" are read through `SENTENCES`, which drops asking words and turns family words into women's, men's or children's.
- **Two colors.** "Blue and white" wants a piece with both, led by either; "coral pink" and "olive green" are one color. If nothing has both, the first color is kept and the page says the second was dropped.
- **Plus sizes, and big and tall,** are read from the name (curve, tall, extended) or the sizes in stock (3XL and up).
- **Names we don't carry stay as typed.** `REAL_WORDS` holds brands and words that must not be "corrected" into something else ("skims" to "skies"); `TYPOS` holds common misspellings the one-letter check misses ("blak", "sandles").
- **Whose piece it is** follows the name when the name says so (`correctGender` in `src/utils/garment.js`): "Shoes - Big Kids" is children's even when the store's feed says men's.
- Size words are only read as a size when they look like one ("size 10", "in medium"), so "oversized" is not read as "over".
- Test changes against the whole catalogue, not a few queries: run the most common 700 words through `searchCatalog` on each page's slice of the catalogue and confirm none is "corrected".

## Sportswear

`src/utils/sportswear.js` decides what counts as sportswear (`isSportswear`): known athletic stores, plus product-name words (leggings, sports bra, running, gym, yoga...), minus things that only share a word (dress pants, sleepwear, loungewear, boots). It powers `/shop?collection=sportswear`, the Item filter's Activewear option, the home page "Made to Move" tile, the nav and footer links, and the type buttons (`?kind=`, from `sportKind`). Stores file sportswear under many categories, which is why this is decided from the listing rather than the category field.

## Sample listings are hidden by default

About 7,800 items from the product API have no `productUrl`: an example name and price in a store's typical range, shown with an illustration, that open the store's search. `isSampleListing()` in `src/services/catalogService.js` identifies them (no exact product page). Every page uses real items only (`getRealProducts()`), and the shop opts samples back in with `?samples=1` (the "Sample listings" filter, or the button in the note that appears when a search finds few real items). Luxury houses, the big department stores and the Asian-market stores are almost entirely samples, so those searches show how few real items exist and link to the store's own site. Real products from a store (feed or affiliate) bring it back automatically.

## Affiliate links (off until approved)

`src/utils/affiliate.js` is how the site will earn money; the step-by-step setup (where to apply, what to copy, how to test) is in `AFFILIATES.md`, and `npm run check:affiliate` ranks stores by item count and checks every rule. While `affiliateRules` is empty nothing changes and the privacy, disclosure, cookie and Help pages say we earn nothing. To switch a store on, add one rule with its hostname and a `wrap(url)` made with one of the `networks` builders (Rakuten, Awin, CJ, Impact, or the store's own parameters). Links on the page keep the store's own address; `installAffiliateClicks()` (called in `main.jsx`) swaps in the tracking link at the moment of a click, on any store link anywhere on the site, and only if the visitor allowed "Advertising and affiliate" in the cookie choices. Ruled stores' links get `rel="sponsored"` and show "Affiliate link: we may earn a commission" on the card. The same switch changes the wording on `/disclosures`, `/privacy` and the Help FAQs (`AFFILIATES_ACTIVE`). Set `LEGAL_UPDATED` in `src/data/legalPages.js` when you turn it on. If a network instead gives a script tag (Skimlinks, Sovrn), that script sets cookies and loads from a third party, so the privacy page and the "no tracking" claims need rewriting in the same change.

## Fast delivery (`/fast`)

The "Need it fast" page, the same-day filter in the shop (`?fast=1`), and the note on product cards come from `src/utils/fastDelivery.js`. Fits Me Right doesn't deliver anything: the page points shoppers to stores that sell through DoorDash and to same-day pickup, and says plainly what's realistic for a deadline (a tuxedo rental, for example, needs a week or more). Only retailers with a recent published announcement are listed; update `fastDeliveryRetailers` and `FAST_DELIVERY_CHECKED` when that changes, and keep the sources current.

Running our own delivery (a "get it in an hour" button inside the site) would mean DoorDash Drive: a DoorDash developer account, a sandbox build and review with DoorDash before production keys, a pickup address for every store item, and per-delivery fees (reported at roughly $7 to $11 in the U.S.). It also needs stores' agreement to hand over items, so it isn't built.

## The Fashion Guru (`/concierge`)

The concierge service: a consult with an AI about the fashion profile a shopper wants. Switched off by `GURU_OPEN` in `src/data/services.js`; the steps to open it are in `03-Server-Code/README.md`. The AI only gives advice and search words, and `src/utils/guruPicks.js` looks those up in our own listings.

## Shop by body type (`/body-type`)

Finds real listings for the clothes the Fit Guide suggests for a body type. It works without AI; `AI_PICKS_OPEN` in `src/data/services.js` lets an AI choose among the same listings (steps in `03-Server-Code/README.md`).

The page shows everything that suits the choices (`everythingFor`): the Fit Guide's ideas first, then the rest of the catalog by category, each list opening with 8 pieces and a "Show more" button. `shortlistsFor` gives the short lists the AI would choose from.

Picks leave out cuts the Fit Guide says to go easy on (`GO_EASY`; keep it in step with `goEasy` in `src/data/fitGuide.js`) and pieces cut for another height or size range. Plus and Big & Tall pieces must be listed in larger sizes, unless the shopper picks a size. Men's jackets and suits rarely list sizes, so for Big & Tall those fill in last.

## Fit guide (`/fit-guide`)

Short styling suggestions for each of the site's body types, written from published stylist guides and kept in `src/data/fitGuide.js` (the page is `src/pages/FitGuide.jsx`; the body-type step of the style flow links to it). Every entry names its sources, and the page says plainly that these are opinions that the guides don't always agree on. Each "shop the ideas" button is a plain `/shop?gender=…&q=…` search for a garment the advice mentions; stores don't publish body-type fit, so results are not filtered by shape. When you change a button's search, check that it still returns plenty of items.

## Wishlist and style profiles

The heart on any product card saves it to `/wishlist`. The account icon opens `/profiles`, which lists style profiles saved from the guided flow. Both are stored per-browser in `localStorage` — there is no account system or server-side storage.

## Data quality checks

`npm run audit` runs three checks against the merged catalog before you ship a data change:

- `audit:catalog` — every product has a valid category, gender, color, price, and vendor.
- `audit:links` — every product resolves to a real destination: an exact `productUrl` or a working `retailerSearchUrl()` fallback.
- `audit:images` — every `/assets/...` reference in `src` exists in `02-Public-Assets` before it ever reaches Vite.

## Publish the site

Run `npm run build` to create the deployable `dist` folder. The live site runs on Kinsta's Sevalla static hosting; Netlify, Vercel, and Cloudflare Workers (`wrangler.jsonc`) configurations are also included. See [HOSTING.md](./HOSTING.md) for how to deploy a change, the API allow-list, and connecting the domain.
