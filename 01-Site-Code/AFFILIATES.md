# Affiliate links: setup guide

This is how Fits Me Right earns money: a store pays a commission when someone clicks through from the site and buys. The code is ready. Each store stays off until its program approves the site and you add one rule for it.

## 1. Before applying

- **The site should be live at fitsmeright.com.** Networks review the website you apply with. The private preview is hidden from search engines and says "don't share this link", so it is a poor address to apply with.
- **Have ready:** the site address, a sentence on what it does ("a fashion discovery site that sends shoppers to stores' own product pages, sorted by size, shape and budget"), how people find it (search, social), and the owner's legal name or business for payouts and tax forms (US networks ask for a W-9). The owner fills in bank and tax details on the network's own site; they never go in this repo.
- **The disclosure is already handled.** Cards say "Affiliate link: we may earn a commission", links carry `rel="sponsored"`, and the Disclosures, Privacy, Help and cookie pages switch to the commission wording automatically.

## 2. Where to apply

Most stores in the catalogue are on Shopify. Brands choose their own network, and some run programs in-house, so:

1. Run `npm run check:affiliate` (from `01-Site-Code`). It lists the stores with the most items first. Start with those.
2. For each store, look for "Affiliates" or "Partners" in the footer of its website, or search the store's name in each network's advertiser directory after you join:
   - **Impact** (impact.com)
   - **Rakuten Advertising**
   - **CJ** (cj.com)
   - **Awin** (ShareASale's programs are moving to Awin)
   - **Shopify Collabs** (many small Shopify brands)
   - A brand's own in-house program
3. Join each network once as a publisher, then apply to each brand inside it. Brands approve or decline one by one, and each states its own commission rate and cookie length. Note them down; don't assume.

## 3. What to copy after a store approves

| Network | What you need | Rule builder |
|---|---|---|
| Rakuten | your publisher id (`id=` in your links) and the store's advertiser id (MID) | `networks.rakuten({ publisherId, advertiserId })` |
| Awin | your publisher id and the store's advertiser id | `networks.awin({ publisherId, advertiserId })` |
| CJ | your website's PID | `networks.cj({ pid })` |
| Impact | the brand's tracking link (looks like `https://brand.sjv.io/c/123/456/789`) | `networks.impact({ trackingLink })` |
| Shopify Collabs / in-house | the exact parameter the program adds to the store's address | `networks.storeParams({ ref: '...' })` |

These ids are not secrets (they appear in every link you share), so they can go in the code.

## 4. Turning a store on

In `src/utils/affiliate.js`, add one line per approved store to `affiliateRules`:

```js
export const affiliateRules = [
  { store: 'Kith', network: 'Rakuten', hosts: ['kith.com'], wrap: networks.rakuten({ publisherId: '…', advertiserId: '…' }) },
]
```

`hosts` is the store's web address without `www.`, as shown by `npm run check:affiliate`.

Then:

1. Run `npm run check:affiliate`. Every rule must show ✓. It prints a tracking link for a real item: open it in a browser and check it lands on that item, and compare it with a link from the network's own link builder.
2. Set `LEGAL_UPDATED` in `src/data/legalPages.js` to today's date (the first time only, or whenever wording changes).
3. `npm run dev`. Accept all cookies, click a card from that store, and check the address goes through the network to the item. Then choose "Reject non-essential" in Cookie settings and check the same card goes straight to the store.
4. Read `/privacy`, `/disclosures` and the cookie settings once: they now describe affiliate links.
5. Commit, then deploy as usual (manual in Sevalla).

## How it behaves

- Links on the page always show the store's own address. The tracking link is swapped in only at the moment of a click, and only if the visitor allowed **Advertising and affiliate** in the cookie choices, because the network sets its own cookie when the link is followed.
- Visitors who reject that, or never choose, go straight to the store and earn nothing. That is the cautious default. Tracking until someone opts out would earn more but is a decision for the owner and a lawyer, and the Privacy page and cookie banner wording would need to change with it.
- Commissions never change which items are shown or their order. The Disclosures page promises this, so keep it true.
- A network that gives a script tag instead of links (for example Skimlinks or Sovrn) is a different setup: it loads third-party code and sets cookies on our pages, so the Privacy page and cookie handling would need rewriting first.
