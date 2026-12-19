<p align="center">
  <img src="docs/banner.png" alt="Smarty — bilingual smart-home storefront and admin dashboard" width="100%" />
</p>

<p align="center">
  <a href="https://smarty-kappa.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-smarty--kappa.vercel.app-0071e3?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
</p>

# Smarty — سمارتي

**A bilingual (Arabic RTL / English) smart-home storefront with a complete admin dashboard.**

Smarty is a production-ready e-commerce experience for a smart-home retailer in Egypt. Customers can explore the catalogue, compare devices and protocols, try an interactive 3D smart-home demo, build a variant-aware cart, and place an order that is confirmed over WhatsApp. Store owners manage products, taxonomy, banners, orders, imports, and settings from a password-protected Arabic dashboard.

> **Live site:** [smarty-kappa.vercel.app](https://smarty-kappa.vercel.app) · English: `/en` · Arabic (RTL): `/ar` · Admin: `/dashboard`

---

## Overview

- **Storefront** — `/en` (default) and `/ar` (right-to-left), served with `next-intl`.
- **Admin dashboard** — `/dashboard`, Arabic UI, protected by a password-gated signed session cookie.
- **Design** — clean modern storefront with a blue/deep-navy palette, custom typography (Marcellus, Cormorant Garamond, Inter, IBM Plex Sans Arabic), responsive layouts, and subtle motion.
- **Data** — Firebase Firestore with server-side Admin SDK access, Zod-validated payloads, and signed Cloudinary image uploads.
- **Local preview** — runs immediately with a built-in demo catalogue, no credentials required.

---

## Screenshots

| Storefront — English | Storefront — Arabic (RTL) |
| :---: | :---: |
| [![Home page in English](docs/screenshots/home-en.webp)](https://smarty-kappa.vercel.app/en) | [![Home page in Arabic](docs/screenshots/home-ar.webp)](https://smarty-kappa.vercel.app/ar) |
| **Shop & filters** | **Product details & variants** |
| [![Shop page with filters](docs/screenshots/shop.webp)](https://smarty-kappa.vercel.app/en/shop) | [![Product detail page](docs/screenshots/product.webp)](https://smarty-kappa.vercel.app/en/product/aqara-smart-wall-switch-h1) |
| **Brands** | **3D Smart-Home Demo** |
| [![Brands page](docs/screenshots/brands.webp)](https://smarty-kappa.vercel.app/en/brands) | [![Interactive 3D demo](docs/screenshots/experience.webp)](https://smarty-kappa.vercel.app/en/experience) |

---

## Features

### Storefront
- **Full bilingual experience** — English LTR and Arabic RTL with localized routing, metadata, and UI copy.
- **Rich home page** — hero banner slider, featured collections, promo carousel, catalogue showcase, installation projects, and protocol guides.
- **Smart catalogue** — search, category/brand/protocol filters, price range, availability, colour search, sorting, and pagination.
- **Product details** — image gallery, colour and option variants with live price/stock updates, specs, and related content.
- **Variant-aware cart** — persistent cart drawer keyed by product, variant, and selected options.
- **Guest checkout** — server-validated order form, sequential order number, and one-tap WhatsApp confirmation handoff.
- **Content & trust pages** — brands and brand pages, Wi-Fi/Zigbee/Matter/Z-Wave protocol guides with FAQs, installation request form, contact page, about, shipping, returns, privacy, and terms.
- **Interactive 3D demo** — explore a stylized smart home, place devices, and run scenarios (WebGL with a graceful fallback).
- **SEO ready** — per-locale metadata, canonical and `hreflang` alternates, Open Graph, sitemap, and robots.txt.

### Admin Dashboard (`/dashboard`)
- **Password gate** — constant-time password check, HMAC-signed `HttpOnly` session cookie, same-origin checks, and rate limiting (Upstash Redis when configured, Firestore fallback).
- **Overview** — quick access to all store management areas.
- **Products** — brand/category views, full product editor with images, pricing, stock, variants, option groups, specs, and auto-generated SKUs.
- **Taxonomy** — manage categories, brands, and filter tags.
- **Price & stock import** — upload CSV or Excel files with dry-run preview, set/add modes, and selective updates to prices, stock, and details.
- **Orders** — review customer orders, update statuses, view summaries, and delete orders.
- **Banners** — manage hero and promo slides with ordering and visibility controls.
- **Store settings** — WhatsApp number, contact details, social links, delivery settings, and site content.
- **Image uploads** — signed Cloudinary uploads directly from the dashboard.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS 3, Radix UI primitives, Lucide icons, Framer Motion, Sonner |
| **State & forms** | Zustand (persisted cart), React Hook Form, Zod |
| **Internationalization** | next-intl (Arabic RTL + English LTR) |
| **3D experience** | Three.js, React Three Fiber, Drei |
| **Data & auth** | Firebase Admin SDK + Firestore, password-gated admin sessions, Upstash Redis (optional) |
| **Media** | Cloudinary signed uploads |
| **Import/export** | Papa Parse, SheetJS (XLSX) |
| **Deployment** | Vercel, Firebase Security Rules |

---

## Getting Started

### Prerequisites

- **Node.js 22.x** (the Firebase SDK is pinned to `12.9.0` for Node 22 compatibility; Node 24+ is not required)
- **npm 10+**
- Optional for full backend: a Firebase project (Firestore + service account), a Cloudinary account, and the Firebase CLI (`npm i -g firebase-tools`)

### Quick Start

```bash
git clone https://github.com/yousefashraf-dev/smarty.git
cd smarty
npm install
cp .env.example .env.local   # fill in real values when connecting services
npm run dev                  # http://localhost:3000 -> redirects to /en
```

The app boots **without Firebase credentials**. In development it automatically falls back to the built-in demo catalogue, so the entire storefront can be reviewed locally right away. In production, demo data is disabled unless `SMARTY_DEMO_CATALOG=true`.

Open:

- Storefront (English): <http://localhost:3000/en>
- Storefront (Arabic RTL): <http://localhost:3000/ar>
- Admin dashboard: <http://localhost:3000/dashboard>

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
npm run seed -- --dry-run   # validates seed data without writing or credentials
```

### Environment Variables

Copy `.env.example` to `.env.local` and fill in what you need. Every variable is documented in that file.

| Group | Variables | Notes |
| --- | --- | --- |
| **Site** | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | Production URL and default WhatsApp number |
| **Firebase client** | `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` | Safe to expose; used by browser SDK |
| **Firebase Admin** | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET` | **Server-only secrets** from a service account key |
| **Dashboard auth** | `DASHBOARD_PASSWORD`, `DASHBOARD_SESSION_SECRET`, `DASHBOARD_SESSION_HOURS` | Session secret must be at least 32 characters |
| **Cloudinary** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Server secrets plus public cloud name |
| **Optional** | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SMARTY_DEMO_CATALOG`, `NEXT_PUBLIC_USE_FIREBASE_EMULATOR`, `ADMIN_EMAIL` | Rate limiting, demo catalogue, emulators |

> Keep `FIREBASE_PRIVATE_KEY` on one line with literal `\n` escapes, wrapped in quotes. Never commit `.env.local` or service-account JSON files.

### Firebase Setup

1. Create a project at <https://console.firebase.google.com>.
2. Create a **Firestore Database** (production mode is fine; rules live in this repo). Enable Storage only if you need Firebase Storage (it requires the Blaze plan; Cloudinary handles store images).
3. **Project settings → General → Your apps** — add a Web app and copy the config into the `NEXT_PUBLIC_FIREBASE_*` variables.
4. **Project settings → Service accounts → Generate new private key** — set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, and `FIREBASE_STORAGE_BUCKET`.
5. Point the CLI at your project:

   ```bash
   firebase login
   firebase use --add          # choose your project, alias: default
   ```

6. Deploy security rules and indexes:

   ```bash
   npm run deploy:rules        # firestore.rules + storage.rules
   firebase deploy --only firestore:indexes
   ```

**Security model**

- `categories`, `brands`, `tags`, `products`, `banners`, `partnerLogos`, `siteSettings`: public read, no client writes, admin-only writes through the server.
- `orders`, `counters`, `profiles`: no public access; written server-side only.
- Storage rules: public read, authenticated admin-claim writes, 5 MB image limit, `image/*` allowed.

### Seed the Database (Optional)

The seed script is idempotent (fixed document IDs, `set` semantics) and uses placeholder assets from `public/images/seed/`.

```bash
npm run seed -- --dry-run   # no credentials needed; prints counts
npm run seed                # writes to Firestore
```

It creates demo categories, brands, protocol/feature tags, partner logos, banners, bilingual products with variants, `siteSettings/main`, and the order counter (created only if missing — never resets an existing sequence).

### Dashboard Access

Set `DASHBOARD_PASSWORD` and `DASHBOARD_SESSION_SECRET` (32+ random characters) in `.env.local`, then sign in at `/dashboard/login`. The dashboard uses a signed session cookie (`__smarty_admin`) with rate-limited login — no Firebase Auth account is required.

### Cloudinary

Store images are hosted on Cloudinary. Uploads are **signed server-side** (`src/lib/storage.ts`), never unsigned from the browser. `next.config.mjs` allows `res.cloudinary.com` image URLs; replace seed placeholder images from the dashboard as needed.

### Local Firebase Emulators (Optional)

Install Java 11+ for the Firestore emulator, then:

```bash
firebase emulators:start --only firestore,auth,storage --project demo-smarty
```

In a second terminal, add to `.env.local` (and clear real service-account values):

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
FIREBASE_PROJECT_ID=demo-smarty
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-smarty
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
```

Then run `npm run seed` and restart `npm run dev`.

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run lint` | ESLint (flat config) |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm run format` | Prettier write |
| `npm run seed -- [--dry-run]` | Seed Firestore catalogue + settings |
| `npm run emulators` | Local Firestore/Auth/Storage emulators |
| `npm run deploy:rules` | Deploy Firestore + Storage rules |
| `npm run set-admin -- --email X \| --uid X` | Legacy helper: set Firebase `admin` custom claim (not used by the password-gated dashboard) |

---

## Project Structure

```text
src/
  app/
    (site)/[locale]/          # Bilingual storefront (home, shop, product, brands, protocols, …)
    (dashboard)/dashboard/    # Arabic admin dashboard (login, products, orders, import, …)
    api/                      # Order + admin API routes
    globals.css robots.ts sitemap.ts icon.svg
  components/
    brand/ cart/ decorative/ experience/ home/ installations/
    layout/ product/ providers/ protocols/ shared/ shop/ ui/
  i18n/                       # Routing, request config, navigation helpers
  lib/
    firebase/client.ts        # Lazy browser SDK singleton
    firebase/admin.ts         # Server-only Admin SDK singleton
    auth/                     # Session cookie, rate limiting, security helpers
    catalog/                  # Catalogue queries, filters, pricing, demo fallback
    products/                 # Product preparation, derivation, CSV/Excel import
    storage.ts                # Cloudinary signed upload/delete
    pricing.ts                # Single source of truth for price/stock/onSale
    arabic.ts                 # Arabic normalization + search keywords
  schemas/                    # Zod schemas (products, taxonomy, orders, settings)
  stores/cart.ts              # Zustand cart (keyed by product + variant + options)
  types/models.ts             # Firestore document types
  data/seed-data.ts           # Canonical demo/seed catalogue
  middleware.ts               # next-intl routing + /dashboard session gate
messages/{ar,en}.json         # UI copy
scripts/                      # seed.ts, set-admin.ts
public/                       # Fonts, product images, seed images, templates
docs/                         # README banner and screenshots
firestore.rules storage.rules firestore.indexes.json firebase.json
```

Notes:

- There is no `src/app/layout.tsx`: the two route groups provide root layouts, keeping the storefront bilingual and the dashboard Arabic-only.
- `/` redirects to `/en`; `/ar` serves the RTL Arabic experience. Unknown locales return 404.
- Prices are stored in EGP as numbers and formatted via `src/lib/format.ts`.
- Stock/price display values (`finalPrice`, `totalStock`, `inStock`, `onSale`) are precomputed on write via `src/lib/pricing.ts`.

---

## Deployment (Vercel)

1. Import the repository into Vercel.
2. Add every required variable from `.env.example` in **Project → Settings → Environment Variables** (use the production `NEXT_PUBLIC_SITE_URL`, e.g. `https://smarty-kappa.vercel.app`).
3. Build command: `npm run build` · Node.js **22.x**.
4. After the first deploy, deploy security rules/indexes from your machine:

   ```bash
   npm run deploy:rules
   firebase deploy --only firestore:indexes
   ```

5. Paste `FIREBASE_PRIVATE_KEY` with `\n` escapes (not real newlines) on Vercel.

---

## Security Notes

- Never commit `.env.local` or service-account JSON files.
- Never import `src/lib/firebase/admin.ts` or `src/lib/storage.ts` into client components (`server-only` guards this).
- All prices, stock, discounts, and order totals are computed server-side; client input is validated with Zod.
- Firestore rules deny all client writes to catalogue and order collections.
- Admin routes verify the signed session cookie server-side and validate same-origin requests.

---

## Troubleshooting

<details>
<summary><strong>Firestore / Firebase SDK issues</strong></summary>

- **`Service firestore is not available` / duplicate `@firebase/component`** — Do not upgrade Firebase to 12.19+/13.x on Node 22. This repo pins `firebase@12.9.0` and uses npm `overrides` to keep a single set of `@firebase/*` packages. Reinstall with `rm -rf node_modules package-lock.json && npm install` if it reappears.
- **`Missing environment variable` during seed** — Fill the `FIREBASE_*` service-account values in `.env.local`; `npm run seed -- --dry-run` works without them.
- **Demo products instead of Firestore data** — The development fallback is active because the Admin SDK could not initialize. Add valid service-account values and restart the dev server. In production the fallback is off unless `SMARTY_DEMO_CATALOG=true`.
- **Storage setup asks for billing** — Firebase Storage requires the Blaze plan. Firestore works on Spark; Cloudinary can host images instead.

</details>

<details>
<summary><strong>Build & tooling issues</strong></summary>

- **Google Fonts fail during build** — `next/font/google` needs network access at build time. Offline builds can use local font files in `public/fonts/`.
- **Firebase CLI / Node version errors** — Node 22.14+ works. Some Firebase CLI releases require Node 20+.
- **`firebase emulators:start` fails with "Java not found"** — Install a JRE (e.g. `sudo apt install openjdk-17-jre-headless`) or use the demo preview instead.

</details>

<details>
<summary><strong>Dashboard access</strong></summary>

- **Dashboard redirects to `/dashboard/login`** — Expected when the session cookie is missing, invalid, or expired. Sign in with `DASHBOARD_PASSWORD`; make sure `DASHBOARD_SESSION_SECRET` is at least 32 characters.
- **`set-admin` says "no user record"** — The legacy Firebase Auth helper requires creating the user in Firebase Console first. The current dashboard does not require a Firebase Auth user.

</details>

---

<p align="center">
  <sub>Smarty — سمارتي · A smarter home.</sub>
</p>
