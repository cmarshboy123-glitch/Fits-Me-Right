# Fits Me Right — API Server

A small Express + Prisma API that serves the product catalog from a real
Postgres database, replacing the static files bundled into the frontend
(`01-Site-Code/src/data/*`). This is the backend half of the Heroku move —
see `../01-Site-Code` for the React site itself, which will eventually call
this API instead of importing those static files directly.

## Stack

- **Express** — HTTP server and routing
- **Prisma** — schema, migrations, and the database client
- **Postgres** — via the Heroku Postgres add-on in production

## Local setup

```bash
npm install
cp .env.example .env      # then fill in a real DATABASE_URL
npm run db:push           # creates the Product table from prisma/schema.prisma
npm run db:seed           # loads the 124 products from 01-Site-Code's data files
npm run dev                # starts the API on http://localhost:3000
```

You need a Postgres database to point `DATABASE_URL` at locally — either a
local Postgres install, or just point it at your Heroku Postgres add-on's
URL (get it with `heroku config:get DATABASE_URL -a <your-app-name>`) once
that exists.

You can sanity-check the migration logic without any database at all:

```bash
node prisma/seed.mjs --dry-run
```

## Deploying to Heroku

Once the Heroku app exists and has the **Heroku Postgres** add-on attached
(this sets `DATABASE_URL` automatically):

```bash
heroku git:remote -a <your-app-name>
heroku config:set CORS_ORIGINS="https://fits-me-right.cmarshboy123.workers.dev"
git subtree push --prefix 03-Server-Code heroku main
```

(`git subtree push` is needed because this server lives in a subfolder of
the same repo as the frontend — Heroku expects a repo root at the app's
top level.)

The `Procfile`'s `release` phase runs `prisma db push` automatically on
every deploy, so the database schema stays in sync with `schema.prisma`
without a manual step. Run `npm run db:seed` once by hand afterward
(`heroku run npm run db:seed -a <your-app-name>`) to load the initial
catalog — it's safe to re-run any time the source data changes.

## API

### Accounts (sign up, sign in, password reset)

Optional shopper accounts whose only job is to keep the Look Book on every device. Passwords are hashed
with Node's built-in scrypt (`src/lib/passwords.js`); sign-in sessions (30 days) and reset links (1 hour,
single use) are random tokens of which only a SHA-256 hash is stored. The site sends the token as
`Authorization: Bearer …` (no cookies). Sign-in, sign-up and reset are rate limited per IP, and reset
emails per address (`src/middleware/rateLimit.js`).

- `POST /api/auth/signup` `{ email, password }` → `{ token, user }`
- `POST /api/auth/signin` `{ email, password }` → `{ token, user }`
- `GET /api/auth/me`, `POST /api/auth/signout` (signed in)
- `POST /api/auth/forgot` `{ email }` → always `{ ok: true }` (never says whether the email has an account);
  emails a link to `<site>/reset-password#token=…`
- `POST /api/auth/reset` `{ token, password }` → new password, every other device signed out, `{ token, user }`
- `POST /api/auth/change-password` `{ currentPassword, newPassword }` (signed in; signs out other devices)
- `GET` / `PUT /api/account/lookbook` (signed in): the shopper's looks, purchases and styling advice
- `DELETE /api/account` `{ password }` (signed in): deletes the account and everything stored with it

Settings (Heroku config vars; see `.env.example`): `SMTP_URL` and `MAIL_FROM` to send reset emails
(without `SMTP_URL`, production refuses reset requests with a clear message, and development prints the
email to the console instead), and `APP_URL`, the site address used in reset links when the request
doesn't come from a site on `CORS_ORIGINS`. The three new tables (User, Session, PasswordReset) are created
by the `release` phase's `prisma db push` on the next deploy.

### Stylists and consultations (`src/routes/stylists.js`)

Account holders can apply as stylists; the owner approves them; shoppers ask an approved stylist for help and,
while the consultation is active, share their looks, purchases and wishlist (never their own advice notes).
No payments. Tables StylistProfile, Consultation and StylistNote (created by the same `prisma db push`).

- `GET /api/stylists`, `GET /api/stylists/:id`: approved profiles only, never the stylist's email
- `GET`/`PUT`/`DELETE /api/stylist/me` (signed in): the stylist's own profile; `PUT` applies or edits
- `GET /api/stylist/clients`, `GET /api/stylist/clients/:id`: requests and consultations; the shopper's Look
  Book is included only while `active`
- `POST /api/stylist/clients/:id/accept|decline|end`, `POST /api/stylist/clients/:id/notes`,
  `DELETE /api/stylist/clients/:id/notes/:noteId`
- `GET /api/consultations`, `POST /api/consultations` `{ stylistId, share: true, brief }`,
  `PUT /api/consultations/:id/brief`, `POST /api/consultations/:id/end` (the shopper's side)
- `GET /api/owner/stylists`, `POST /api/owner/stylists/:id/status` `{ status: approved|paused|declined, note }`
  for accounts listed in `OWNER_EMAILS`; pausing or declining ends that stylist's open consultations

Emails (through the same mailer) go to the stylist on a new request or ended consultation, to the shopper on
accept, decline, end and new notes, to owners on a new application, and to the stylist on approve, pause or
decline. Set `OWNER_EMAILS` on Heroku before the first stylist applies.

### AI picks for Shop by body type (`src/routes/bodyPicks.js`)

`POST /api/body-picks` takes a body type, the Fit Guide's tips and up to 64 numbered listings from the site, and returns `{ picks: [{ piece, why }] }`: numbers from that list only. It answers 503 while switched off, when the day's limit is used up or when the AI fails, and the site then uses its own matching.

It is off until all of this is done:

1. The owner decides whether the Privacy page should mention an AI service (body type and listings go to Anthropic; no name, email or account does).
2. The owner opens a Claude Console account at <https://platform.claude.com>, adds credit, sets a monthly spend limit and creates an API key. The model used, Claude Opus 5.6, needs Anthropic's 30-day data retention.
3. In Heroku > Settings > Config Vars, the owner adds `ANTHROPIC_API_KEY` and sets `AI_PICKS_ENABLED` to `true`. `AI_DAILY_LIMIT` (200 if left out) is the most new questions a day. Never put the key in this repo.
4. Deploy this server, then set `AI_PICKS_OPEN = true` in `01-Site-Code/src/data/services.js`, try it on the preview, and publish.

Each new question costs an estimated 2 to 3 cents; the same choices again within a day are free (until the server restarts). To turn it off fast, set `AI_PICKS_ENABLED` to `false`.

### The Fashion Guru (`src/routes/fashionGuru.js`)

`POST /api/fashion-guru` takes the shopper's form choices and the conversation so far, and returns `{ reply, choices, profile, searches }`. The AI is never sent products and is told not to name any store, brand or price; a reply with a link, a price or a well-known outside shop is replaced. `searches` are plain words the site looks up in its own listings. Nothing said is stored or logged here.

It is off until all of this is done:

1. The owner decides whether the Privacy page should mention an AI service. Here shoppers type their own words, which go to Anthropic (no name, email or account does).
2. The owner sets up the Claude Console account, spend limit and API key described under AI picks above. The same key works for both.
3. In Heroku's Config Vars, the owner adds `ANTHROPIC_API_KEY` and sets `FASHION_GURU_ENABLED` to `true`. `GURU_DAILY_LIMIT` (200 if left out) is the most answers a day.
4. Deploy this server, then set `GURU_OPEN = true` in `01-Site-Code/src/data/services.js`, try it on the preview, and publish.

Each answer costs an estimated 2 to 3 cents, so a five-message consult is about 10 to 15 cents. To turn it off fast, set `FASHION_GURU_ENABLED` to `false`.

### Catalog

- `GET /health` — liveness check
- `GET /api/products` — the full catalog, as a JSON array. Deliberately
  unfiltered: all of today's search/filter logic already lives in the
  frontend (`01-Site-Code/src/utils/searchIntent.js`) and keeps working
  unchanged against this array — this route's only job is to be a live,
  editable replacement for the old static import.
- `GET /api/products/:id` — a single product.

## Updating the catalog going forward

Once the frontend is switched over to call this API, the product data no
longer lives in the git-tracked JS/JSON files — it lives in the database.
Use `npm run db:studio` (Prisma Studio, a local admin UI) to browse and
edit rows directly, or write additional scripts against `src/lib/prisma.js`.
