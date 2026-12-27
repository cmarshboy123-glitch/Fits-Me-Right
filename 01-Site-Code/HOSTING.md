# Publishing Fits Me Right

Fits Me Right is a React single-page application. The production files are created in `dist` by:

```bash
npm install
npm run build
```

## Where it runs today

| Piece | Where | Notes |
|---|---|---|
| Website (this folder) | Kinsta **Sevalla** static site `fits-me-right`, https://fits-me-right-n7dpm.kinsta.page | Built from the public GitHub repo, root directory `01-Site-Code`, build `npm run build`, publish directory `dist`, error file `index.html` (single-page routing) |
| Product API (`03-Server-Code`) | Heroku app `fits-me-right-api` | Serves the full catalog; the site falls back to a small bundled catalog if it can't be reached |
| Domain | `fitsmeright.com`, registered at Squarespace | Add the DNS records Sevalla shows under the site's Domains tab |
| Older copy (retired) | Cloudflare Workers project `fits-me-right` | Turned off Dec 26, 2026: disconnected from GitHub and its public addresses disabled. The site belongs on Sevalla only; don't run `npm run deploy`, which publishes to Cloudflare |

### Deploying a change to Sevalla

The repo is connected as a public repository, so pushes to GitHub do **not** deploy by themselves.

1. Push to `main` on GitHub.
2. In Sevalla open Static sites, `fits-me-right`, Deployments, then **Deploy now** (branch `main`).

### The API only answers sites on its allow-list

The Heroku app reads a comma-separated `CORS_ORIGINS` config var. Any new address the site is served from (a new domain, a preview URL) must be added there, otherwise the site silently falls back to the small bundled catalog: Thrifty Shopper shows "coming soon" and the shop has far fewer items. Currently allowed: the Cloudflare address, `http://localhost:5180`, the `kinsta.page` address, `https://fitsmeright.com` and `https://www.fitsmeright.com`.

### Connecting `fitsmeright.com`

1. In Sevalla, Domains, **Add custom domain** (`fitsmeright.com`, then `www.fitsmeright.com`).
2. Sevalla shows a TXT record (ownership) and an A or CNAME record (pointing). Add both at the registrar: Squarespace Domains, then DNS Settings, then Add record.
3. Remove the old "Squarespace Defaults" A, HTTPS and `www` records, which conflict. Leave the email-security records alone.
4. Wait for the records to spread; HTTPS is issued automatically once the domain verifies.

**Done (November 2026).** The domain's Squarespace account is the owner's, and every change there asks for an emailed code. Sevalla gave two TXT records per name (`_cf-custom-hostname` and `_acme-challenge`, for the root and for `www`) and then one A record each: `@` to `162.159.153.245` and `www` to `162.159.152.19` (Sevalla can show different addresses later, so check "Show DNS records" before copying these). The Squarespace Defaults group was deleted. Mail uses Google Workspace: MX records, the Google verification TXT, SPF (`v=spf1 include:_spf.google.com ~all`), DMARC (`p=none`) and a DKIM key at `google._domainkey`. The Workspace admin user is `info@fitsmeright.com`; `hello@fitsmeright.com` is an alias on it. Squarespace's Google verification preset held a mistyped code, so Google's exact code was added as a second TXT record at `@`.

## Other hosts

`netlify.toml`, `vercel.json` and `wrangler.jsonc` all keep React Router pages working when someone opens a deep URL such as `/style/body-type` directly. Each host reads its own file, so no shared `_redirects` file is needed.

**Do not add a `public/_redirects` file.** Cloudflare Workers' static-assets deploy rejects a catch-all `/* /index.html 200` rule as an infinite loop, which fails the deploy outright. Single-page fallback on Workers is handled by `not_found_handling` in `wrangler.jsonc`.

`scripts/copy-assets.mjs` runs automatically via `postinstall`/`prebuild`, so the images in `02-Public-Assets` are copied into `public/assets` on every install and build. A new image only shows in `npm run dev` after running `node scripts/copy-assets.mjs`.

## Squarespace

Squarespace does not accept a Vite/React repository as a template, and rebuilding the filters and guided flow with its blocks would need an external service for the product logic. Squarespace is used only as the domain registrar.

## Taking the site offline, and going live again

The site was taken offline on Nov 8, 2026 without touching the domains. Sevalla has no password option for static sites, and the custom domains can only be deleted (re-adding them means new ownership records and emailed Squarespace codes), so the live site was replaced instead:

- The `offline` branch builds only a "coming soon" page (`scripts/offline-build.mjs`, with `noindex` and a robots.txt that blocks crawlers). It was deployed from Deployments, Deploy now, branch `offline`, and the CDN cache was purged (Networking, Purge cache).
- The old `fits-me-right-n7dpm.kinsta.page` address was switched off (Domains, the three dots, Disable). Turn it back on the same way if wanted.
- **To go live again:** Deploy now with branch `main`, then Networking, **Purge cache**. Check the front page and a deep link such as `/shop` afterwards. The `main` branch was not changed.
