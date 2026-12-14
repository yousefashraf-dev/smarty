# Smarty — سمارتي

Bilingual (Arabic-first, RTL) smart-home storefront and admin dashboard.
Built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Firebase, and Cloudinary.

- Storefront: `/{locale}` where `locale` is `ar` (default, RTL) or `en` (LTR)
- Admin dashboard: `/dashboard` (Arabic UI, protected by a session cookie + `admin` custom claim)
- Design: luxury teal/aqua palette, Playfair Display + Manrope + IBM Plex Sans Arabic, animated corner triangles

See `.env.example` for every environment variable.

---

## Status

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Setup, design system, i18n/RTL, base layout, Firebase wiring, data model, rules/indexes, seed, admin script, README | **Done** |
| 2 | Shop catalogue: filters, colour search, product detail, variants gallery, home sections, brands page | **Done** |
| 3 | Cart (variant-aware), checkout, WhatsApp handoff, order counter | Cart drawer + store done |
| 4 | Dashboard: auth, session cookie, products/brands/categories/tags/banners CRUD | Shell + cookie gate only |
| 5 | Inventory / CSV import with undo, settings | Not started |
| 6 | SEO polish, sitemap, structured data, QA | Base SEO present |

> Phase 2 note: the storefront now runs end-to-end on the catalogue (`/shop`, `/brands`, `/product/[slug]`) with filters, colour search, sorting and variant galleries. Checkout and the dashboard login are wired in later phases. Until Firebase credentials are added, `npm run dev` serves the built-in demo catalogue so the design can be reviewed on localhost.

---

## Requirements

- Node.js **22.x** (Node 24+ is not required and the Firebase SDK is pinned to `12.9.0` for Node 22 compatibility)
- npm 10+
- Firebase CLI (`npm i -g firebase-tools`) for rules/index deploys
- A Firebase project (Firestore + Auth + Storage) and a Cloudinary account

---

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in real values
npm run dev                  # http://localhost:3000 -> redirects to /ar
```

The app boots without Firebase credentials. In development it automatically falls back to the built-in demo catalogue (the same 24 products used by the seed), so you can review the whole storefront immediately. In production, demo data is disabled unless `SMARTY_DEMO_CATALOG=true`.

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
npm run seed -- --dry-run   # validates seed data without writing or credentials
```

---

## Preview without Firebase

```bash
npm run dev
```

Open <http://localhost:3000/ar>, `/ar/shop`, `/ar/product/aqara-smart-wall-switch-h1` and `/ar/brands`. A small "demo preview" notice is shown while the local catalogue is in use. No credentials are needed.

To make the site read from your real project, complete the Firebase steps below and add the values to `.env.local`. The demo fallback stops automatically as soon as the Admin SDK can connect.

## Firebase setup

1. Create a project at <https://console.firebase.google.com>.
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. **Firestore Database** → create a database (production mode is fine; rules are in this repo).
4. **Storage** → create a bucket (Storage requires the **Blaze** plan; see Troubleshooting).
5. **Project settings → General → Your apps** → add a Web app and copy the config into `.env.local`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`,
     `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`,
     `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`
6. **Project settings → Service accounts → Generate new private key**. From the JSON file set:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY` — keep it on one line with literal `\n` escapes, wrapped in quotes
   - `FIREBASE_STORAGE_BUCKET`
7. Point the CLI at the project (writes `.firebaserc`):

   ```bash
   firebase login
   firebase use --add          # choose your project, alias: default
   ```

8. Deploy security rules and indexes:

   ```bash
   npm run deploy:rules        # firestore.rules + storage.rules
   firebase deploy --only firestore:indexes
   ```

Security model:

- `categories`, `brands`, `tags`, `products`, `banners`, `partnerLogos`, `siteSettings`: public read, no client writes, admin-claim writes only.
- `orders`, `counters`, `profiles`: no public access; written by server actions/admin only.
- Storage: public read, authenticated admin-claim writes, 5 MB image limit, `image/*` only.

---

## Local Firebase emulators (optional)

The Admin SDK and seed script understand the standard emulator hosts. Install Java 11+ first (the Firestore emulator needs it), then:

```bash
firebase emulators:start --only firestore,auth,storage --project demo-smarty
```

In a second terminal add these to `.env.local` (and clear the real service-account values):

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
FIREBASE_PROJECT_ID=demo-smarty
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-smarty
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
```

Then run `npm run seed` and `npm run set-admin -- --email admin@smarty.test`. Restart `npm run dev` after changing `.env.local`.

## Seed the database

The seed is idempotent (fixed document IDs, `set` semantics) and uses placeholder SVGs from `public/images/seed/`.

```bash
npm run seed -- --dry-run   # no credentials needed; prints counts
npm run seed                # writes to Firestore
```

It creates:

- 5 categories, 8 brands, 8 protocol/feature tags, 8 partner logos, 2 banners
- 24 bilingual products (4 with colour variants), with computed `finalPrice`, `totalStock`, `inStock`, `onSale`, `nameNormalized`, and Arabic-aware `searchKeywords`
- `siteSettings/main` and `counters/orders` (counter is only created if missing — never resets an existing order sequence)

---

## Create the admin user

1. **Authentication → Users → Add user** (email + password).
2. Grant the admin custom claim and create the `profiles/{uid}` document:

   ```bash
   npm run set-admin -- --email admin@example.com
   # or
   npm run set-admin -- --uid FIREBASE_UID
   ```

3. Sign out and back in (or refresh the ID token) so the new claim appears in the token.

The dashboard expects a Firebase session cookie named `__session`. It is created by the login server action in Phase 4; until then `/dashboard` redirects to `/dashboard/login`.

---

## Cloudinary

Images are stored on Cloudinary. Uploads are **signed** server-side (`src/lib/storage.ts`), never unsigned from the browser.

In `.env.local`:

```bash
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
```

`next.config.mjs` already allows `res.cloudinary.com` image URLs. Seed images are local placeholders; replace them from the dashboard in Phase 4.

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run lint` | ESLint (flat config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` | Prettier write |
| `npm run seed -- [--dry-run]` | Seed Firestore catalogue + settings |
| `npm run set-admin -- --email X \| --uid X` | Set `admin: true` claim + admin profile |
| `npm run emulators` | Local Firestore/Auth/Storage emulators (optional) |
| `npm run deploy:rules` | Deploy Firestore + Storage rules |

---

## Project structure

```
src/
  app/
    (site)/[locale]/        # storefront root layout (html/body, fonts, header/footer)
    (dashboard)/dashboard/  # separate admin root layout (Arabic RTL)
    global-error.tsx robots.ts sitemap.ts icon.svg
  components/
    brand/ cart/ decorative/ home/ layout/ providers/ shared/ ui/
  i18n/                     # routing, request config, navigation helpers
  lib/
    firebase/client.ts      # lazy browser SDK singleton
    firebase/admin.ts       # server-only Admin SDK singleton
    storage.ts              # Cloudinary signed upload/delete
    pricing.ts              # single source of truth for price/stock/onSale
    arabic.ts               # Arabic normalisation + search keywords
  schemas/                  # Zod schemas (products, taxonomy, orders, settings)
  stores/cart.ts            # Zustand cart (keyed by product + variant)
  types/models.ts           # Firestore document types
  data/seed-data.ts         # canonical demo/seed catalogue (24 products)
  middleware.ts             # next-intl + /dashboard cookie gate
messages/{ar,en}.json       # UI copy
scripts/                    # seed.ts, set-admin.ts
firestore.rules storage.rules firestore.indexes.json firebase.json
```

Notes:

- There is **no** `src/app/layout.tsx`: the two route groups provide root layouts, which keeps the storefront bilingual and the dashboard Arabic-only.
- `/` redirects to `/ar` via middleware. Unknown locales 404.
- Prices are stored in EGP as numbers; format with `src/lib/format.ts`.
- All stock/price display values are precomputed on write via `src/lib/pricing.ts` so product cards never need to read variants client-side.

---

## Deploy to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add every variable from `.env.example` in **Project → Settings → Environment Variables** (use your production `NEXT_PUBLIC_SITE_URL`).
3. Build command `npm run build`, Node 22.x.
4. After the first deploy, add the Vercel domain to Firebase **Authentication → Settings → Authorized domains**.
5. Redeploy rules/indexes from your machine with `npm run deploy:rules` and `firebase deploy --only firestore:indexes`.

`FIREBASE_PRIVATE_KEY` must be pasted with `\n` escapes (not real newlines) on Vercel.

---

## Troubleshooting

**`Service firestore is not available` / duplicate `@firebase/component`**
Do not upgrade Firebase to 12.19+/13.x on Node 22. This repo pins `firebase@12.9.0` and uses npm `overrides` to keep a single set of `@firebase/*` packages. Re-install with `rm -rf node_modules package-lock.json && npm install` if it reappears.

**Firebase CLI / Node version errors**
Node 22.14+ works. Some Firebase CLI releases need Node 20+; upgrade Node if the CLI refuses to start.

**Storage setup asks for billing**
Firebase Storage now requires the Blaze plan. Firestore + Auth work on Spark; Cloudinary can host images if you prefer not to enable Storage.

**Google Fonts fail during build**
`next/font/google` needs network access at build time. If your environment is offline, replace `src/lib/fonts.ts` with local font files and rerun the build.

**Seed fails with `Missing environment variable`**
Fill the `FIREBASE_*` service-account values in `.env.local`. `npm run seed -- --dry-run` works without them.

**I see demo products instead of my Firestore data**
The app is using the development fallback because the Admin SDK could not initialise (missing/invalid credentials). Add the service-account values to `.env.local` and restart the dev server. In production the fallback is off unless `SMARTY_DEMO_CATALOG=true`.

**`firebase emulators:start` fails with "Java not found"**
Install a JRE (for example `sudo apt install openjdk-17-jre-headless`) or skip emulators and use the demo preview until the real project is ready.

**`set-admin` says "no user record"**
Create the user first in Firebase Console → Authentication → Users.

**Dashboard redirects to `/dashboard/login`**
Expected until Phase 4 wires the login form and sets the `__session` cookie.

---

## Security notes

- Never commit `.env.local` or service-account JSON files.
- Never import `src/lib/firebase/admin.ts` or `src/lib/storage.ts` into client components (`server-only` guards this).
- All prices, stock, discounts, and order totals are computed server-side; client input is validated with Zod.
- Firestore rules deny all client writes to catalogue and order collections.
