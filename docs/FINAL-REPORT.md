# Astro Raj — fresh build: final report

Date: 3 Dec 2026 · Repository: https://github.com/Hackerboy19/astro-raj.com (branch `main`)

**Live preview: https://astro-rajcom.vercel.app** — Vercel project `astro-raj.com`, auto-deploys from `main`.
Deployment protection (Vercel SSO) is on, so the link asks for a Vercel login; turn it off in
Project → Settings → Deployment Protection to share it with the client. The old `astro-raj` Vercel project
was not touched, and astro-raj.com DNS is unchanged.

## 1. Official website audit

- Source: **https://www.astro-raj.com/** only. astro-raj.com shows the real Astro Raj business (Mr. Rajesh Agarwal, Jaipur), confirmed by the client.
- All 74 URLs in the site's `sitemap.xml` were checked; 66 content pages were extracted in a real browser, plus the store, reviews, policy and payment pages. `index-services.php` returns 404.
- 310 content images were found. 299 were downloaded and stored in `/public/media`; 11 return 404 on the source.
- The source is a 2019-era PHP site. It has inconsistent phone numbers, experience years and accuracy percentages, no product catalogue, no review entries, a named-less "payment gateway", and many 2017–2021 tournament pages. Full list in `docs/CONTENT-INVENTORY.md`.

## 2. Verified content inventory

See [`CONTENT-INVENTORY.md`](CONTENT-INVENTORY.md). It has the old URL → new route map for all 66 pages, every business fact with its source page, what was left out and why, the spelling fixes, and the source gaps.

## 3. Pages developed (70 routes)

| Area | Routes |
|---|---|
| Home | `/` (hero, six index.php teasers, founder, services, free services, predictions/remedies, customer feedback, contact CTA) |
| Services (13 + Online Face Reading) | `/services`, `/services/[slug]` |
| Free Services (3) | `/free-services`, `/free-services/[slug]` |
| Prediction (31) | `/predictions`, `/predictions/[slug]` |
| Remedies (11) | `/remedies`, `/remedies/[slug]` |
| Other | `/about`, `/contact`, `/payment`, `/reviews`, `/store`, `/disclaimer`, `/privacy-policy`, 404, error, loading |

## 4. Features implemented

- Content pipeline that renders the source text directly, so no business copy was typed by hand.
- **Compliance filtering (brief §9/§13):** feedback containing financial-profit, guaranteed-win,
  loss-recovery or match-fixing claims, and customer enquiries that are not feedback, are withheld from
  published sections (4 of 23 items published, 19 documented and withheld); tournament pages covering only
  past seasons are marked as archive and are not promoted as current; betting-tip pages stay in the menu
  but are not promoted; remedy and health pages carry a "not medical advice" notice.
- Sticky header with dropdowns and a grouped Prediction mega-menu, plus a mobile drawer with accordions, Escape-to-close and a skip link.
- Sidebar on every content page with call/WhatsApp/mail buttons and a call-back form. Floating call and WhatsApp buttons.
- 3-step checkout: choose (INR 500 consultation, INR 500 per tarot card, or a custom amount as on payment.php), billing details (the source's fields), then payment (online or bank transfer/NEFT/Paytm).
- Modular payment layer: provider interface and registry → `/api/orders` (price computed on the server from the verified catalogue) → `/api/payments/webhook` (signature-verified; the only path to "paid").
- Newsletter and call-back forms → `/api/leads` → `LEADS_WEBHOOK_URL`.
- Permanent redirects from every old `.php` URL.
- Store page with the source's categories and an honest empty state (the source has no products).

## 4b. Design pass

The palette and typefaces are fixed by the brief and unchanged. The pass removed treatments that read as
stock template chrome and replaced them with structure drawn from this site's own material:

- **Dropped:** tracked-out ALL-CAPS eyebrow labels above every heading, the `→` appended to every link and
  button, 01/02/03 numbering on content that is not a sequence, and a single identical card style used for
  every kind of content.
- **Source images are framed as artefacts.** The legacy banners are 2010s stock and neon graphics that fight
  the warm palette. They now sit in a sandstone mat with a hairline and a slight desaturation, so they read
  as material carried over from the old site rather than as this site's art direction.
- **"Start with your concern".** Most services and remedies on astro-raj.com are named "<trouble> Solutions".
  The homepage now sets the trouble large and the repeated words small underneath, as a scannable directory,
  in place of two panels of identical chips. Presentation order only; nothing added or removed.
- **The source's own questions carry the content pages.** Lines like "Confused To Choose Right Career Path?"
  are set in display italic against a gold rule, so each page reads in the client's voice.
- **Reading measure** capped at 66 characters (it was ~95), with hairline-ruled section headings.
- Paper grain on the background, a lighter card radius, the brief's #E6DCCB used as the border token
  throughout, and sentence-case labels.

## 5. Animations implemented

Hero: line-mask heading reveal, rotating "Raise your Stars ! / Business ! / Career ! / Love !" (wording from index.php), arched clip-path image reveal, GSAP scroll parallax and scale, and a zodiac-wheel SVG that draws in and turns with scroll. Elsewhere: word-by-word page titles, scroll-triggered reveals, staggered cards, image zoom with card lift and border transition, animated arrows, a scroll progress bar, the sticky-header transition, a spring-animated active-nav underline, dropdown and drawer transitions, an animated checkout progress bar, step transitions, an animated price total, and a testimonial marquee that pauses on hover. With **prefers-reduced-motion**, everything shows immediately with no movement (CSS `[data-motion]` override, verified).

## 6. Functional test results (Playwright, production build)

| Test | Result |
|---|---|
| Desktop dropdown opens and navigates | PASS |
| Active nav indicator on section pages | PASS |
| Logo/Home opens the homepage at the top | PASS |
| Sticky header transition on scroll | PASS |
| Skip-to-content link is the first focusable element | PASS |
| Newsletter validation message | PASS |
| Newsletter says "not connected" when no webhook is set (no fake success) | PASS |
| Checkout: selection, price animation, validation, unconfigured gateway message, bank details | PASS |
| Order API validation; webhook refuses when unconfigured (never marks paid) | PASS |
| Legacy `.php` URL → 308 permanent redirect | PASS |
| Mobile drawer: open, expand, navigate, auto-close | PASS |
| Mobile drawer closes on Escape | PASS |
| Reduced motion: no hidden or moving content | PASS |
| No profit / loss-recovery / fixing claims published on `/` or `/reviews` | PASS |
| Reviews show distinct feedback, no duplicates | PASS |
| Reviews carousel: next scrolls, pagination present, no duplicated slides | PASS |
| Medical notice on remedy and health pages | PASS |
| Archive tournaments marked, not promoted as current; betting tips not promoted | PASS |
| Footer covers every section and all footer links resolve | PASS |
| Lead delivery to a real CRM/email | NOT TESTED (no `LEADS_WEBHOOK_URL`) |
| Real online payment | BLOCKED (no gateway confirmed) |
| Prediction-software login, store login, blog | BLOCKED (no backend; not migrated) |

## 6b. Enhancement pass against the deployed site (3 Dec 2026)

Audited live at https://astro-rajcom.vercel.app in a real browser. Checklist of findings and fixes:
[`AUDIT-2026-12-03.md`](AUDIT-2026-12-03.md).

| Feature | Result |
|---|---|
| Premium visual design | PASS |
| Hero motion | PASS |
| Scroll animations | PASS |
| Service cards | PASS |
| Navigation | PASS |
| Footer links | PASS |
| Forms | PASS (validation, focus, loading and error states; delivery NOT TESTED — no webhook configured) |
| Shop | BLOCKED — astro-raj.com publishes no products or prices |
| Payment page | PASS (checkout, validation, bank details; real payment BLOCKED — no gateway confirmed) |
| Mobile responsiveness | PASS |
| SEO | PASS |
| Build | PASS |

Measured on the deployment: TTFB 108 ms, load 1.2 s, 423–484 KB total transfer, 11 images at 69 KB
served as AVIF/WebP, **CLS 0**, no console errors. 26 automated functional checks pass.

## 7. SEO and responsive QA

| Check | Result |
|---|---|
| `npm run lint` | PASS (0 problems) |
| `npm run typecheck` | PASS |
| `npm run build` | PASS (all routes prerendered) |
| 71 routes return 200 (404 page returns 404) | PASS |
| 70 internal links resolve | PASS |
| No empty `#`/`javascript:` links | PASS |
| No broken images | PASS |
| Exactly one `<h1>` per page | PASS |
| No console errors | PASS |
| No horizontal overflow on any route at 1440×900, 1366×768, 768×1024, 390×844, 375×812, 360×800 | PASS |
| Source `<title>`/meta description, canonical, Open Graph, JSON-LD, alt attribute on every image | PASS |
| sitemap.xml / robots.txt (previews `noindex`) | PASS |
| Lighthouse / Core Web Vitals on Vercel | NOT TESTED |
| Real-device testing (iOS Safari / Android Chrome) | NOT TESTED |

## 8. Files created

`src/app/**` (routes, API), `src/components/{layout,content,home,motion,decor,forms,checkout}`, `src/lib/{content,site,nav,seo,payments/*}`, `scripts/build-content.mjs`, `content-source/*`, `src/content/pages.json`, `public/media/*` (275 images), `public/brand-emblem.png`, `docs/*`, `README.md`, `.env.example`.

## 9. Git commits

```
feat: compliance filtering, accessible reviews carousel, fuller footer
docs: final report
docs: README, content inventory and environment template
feat: SEO — sitemap, robots, legacy .php 301 redirects, security headers
feat: modular payment architecture, checkout flow and lead forms
feat: homepage and all content pages rendered from verified source content
feat: Modern Vedic Luxury design system, header, footer and motion primitives
content: verified astro-raj.com snapshot, image assets and content build pipeline
chore: project setup — dependencies, scripts, gitignore
Initial commit from Create Next App
```
Pushed to the empty repository with no force push. No secrets or bank account numbers are in the history.

## 10. Vercel preview URL

**https://astro-rajcom.vercel.app** — PASS. New Vercel project `astro-raj.com`
(`prj_BvWGGmcvcKfCcfcpo3dQ359ijo1x`), linked to `Hackerboy19/astro-raj.com`, framework auto-detected as
Next.js, building `main` on every push. Latest deployment: commit `4544ba3`, state READY, build ~45s.
Verified after deploy: homepage, a remedy page (medical notice present), and no withheld claims in the
published HTML. Vercel SSO deployment protection is enabled by the team default, so the URL prompts for a
Vercel login — turn it off under Project → Settings → Deployment Protection to share it. The previous
`astro-raj` project was not reused or modified, and astro-raj.com DNS is unchanged pending client approval.

## 11. Missing information and client decisions

1. **Legal/reputational risk (decision needed):** the pages themselves still carry the source's *Cricket Betting Tips*, *IPL Tips* and "jackpot"/"rates"/"fixing" match text, plus remedy pages for medical conditions. Promotion of these is now suppressed and health pages carry a disclaimer, but the underlying page content is unchanged, as the content rule requires. Betting is illegal in most Indian states. Recommend legal review of these pages before launch, and a decision on whether to keep them at all.
2. **19 withheld feedback items** (profit, loss-recovery, match-fixing claims and customer enquiries) are listed in the content inventory. Decide with legal whether any may be published.
3. Confirm the primary phone/WhatsApp number (several conflicting numbers on the source) and the USA fax number.
4. Confirm years of experience (13 / 14 / 15+ / 18 on different pages).
5. Bank account numbers, IFSC and Paytm details to publish (set via environment variables).
6. Payment gateway choice and credentials, plus a database for orders.
7. Where call-back and newsletter submissions should go (`LEADS_WEBHOOK_URL`).
8. Store catalogue (no products or prices on the source).
9. Interior Designer page content (source has a title only); Pregnancy page content (source has a heading only).
10. Blog: migrate it or keep it on another host. It's currently unlinked.
11. Whether the prediction-software login service should be rebuilt.
12. A high-resolution logo with dark lettering (the source logo's lettering is white; the site uses the emblem plus live text).
13. Approval before pointing astro-raj.com DNS to Vercel.
