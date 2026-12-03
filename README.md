# Astro Raj — website

Fresh build of the Astro Raj website (Mr. Rajesh Agarwal, Jaipur). All business content comes from
**https://www.astro-raj.com/** only — see [`docs/CONTENT-INVENTORY.md`](docs/CONTENT-INVENTORY.md).

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Motion · GSAP ScrollTrigger · Lucide icons.
Design direction: *Modern Vedic Luxury* light theme (ivory, sandstone, terracotta, antique gold, deep brown, olive),
Cormorant Garamond + Inter (self-hosted via Fontsource).

## Run

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run build` / `npm start` | Production build / serve |
| `npm run content` | Rebuild `src/content/pages.json` from the source snapshot |

## How content works

```
content-source/astro-raj-inventory.json   ← text snapshot of every astro-raj.com page (browser-extracted)
content-source/image-map.json             ← original image URL → /public/media file
        │  scripts/build-content.mjs   (maps pages to routes, filters menus/widgets, spelling fixes only)
        ▼
src/content/pages.json                    ← rendered by src/components/content/*
```

Copy is never written by hand in page files: pages render the source blocks. To change wording, edit the
snapshot (or the `FIXES` list) and run `npm run content`. Business facts (address, phones, prices) live in
`src/lib/site.ts` and `src/lib/payments/catalog.ts`, each with its source URL.

## Structure

```
src/app/                      routes (home, about, services/[slug], free-services/[slug], predictions/[slug],
                              remedies/[slug], payment, contact, reviews, store, disclaimer, privacy-policy)
src/app/api/leads             newsletter + call-back forms → LEADS_WEBHOOK_URL
src/app/api/orders            creates an order with the configured payment provider
src/app/api/payments/webhook  verified provider webhook → only place an order can become "paid"
src/components/               layout, content renderer, motion, checkout, forms
src/lib/payments/             provider interface, registry, catalogue (verified prices)
```

## Payments

Modular: checkout UI → `/api/orders` → provider adapter → signed webhook → order status.
No gateway is configured because astro-raj.com does not name one. Until one is added, "Online payment"
answers honestly that it is not available and offers bank transfer / phone. Nothing is ever marked paid
without a verified webhook. See `src/lib/payments/adapters/README.md`.

## SEO

Per-page `<title>` and meta description taken from the original page, canonical URLs, Open Graph,
`sitemap.xml`, `robots.txt` (preview deployments are `noindex`), JSON-LD (ProfessionalService + BreadcrumbList,
verified facts only), and permanent redirects from every old `.php` URL to its new route.

## Deployment

1. Create a **new** Vercel project from this repository (framework preset: Next.js).
2. Add environment variables from `.env.example`.
3. Verify the preview URL.
4. Only after client approval: add `astro-raj.com` / `www.astro-raj.com` to the Vercel project and update DNS.
