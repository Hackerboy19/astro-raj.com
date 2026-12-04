# Astro Raj — Business Growth & Revenue Implementation

Date: 4 December 2026 · Repository: `Hackerboy19/astro-raj.com` · Development site: https://astro-rajcom.vercel.app/
Official domain astro-raj.com: **not touched** (no DNS change, no production deployment).

Business facts come only from astro-raj.com and the content already migrated from it (`src/content/pages.json`).
Nothing in this work adds prices, services, testimonials, ratings, availability or products.

## 1. Audit (before development, 4 Dec 2026)

| Area | Status before | Finding |
|---|---|---|
| Framework | PASS | Next.js 15 App Router, React 19, Tailwind 4, GSAP + Motion. 72 routes, all 200. |
| Homepage | PASS | Already cut to 7 sections (brief of 3 Dec). CTA wording updated, service cards lacked a separate Enquire CTA. |
| Service pages | PASS | Each had an enquiry form with the service preselected. |
| Consultation request | PARTIAL | Saved with ID; no consent, no referring page, no UTM, no consultation type, no duplicate guard. |
| Callback form | FAIL | Phone-only form posted to a webhook that is not configured → never stored. |
| Free services | PARTIAL | Generic enquiry form; Prashna "Question related to ?" categories and email reply missing; tarot per-card price path missing. |
| Shop | PARTIAL | Notice + categories + email/phone; no WhatsApp order enquiry, no enquiry form. |
| Phone / WhatsApp | PASS | Verified numbers; no service-specific WhatsApp text; mobile bar had Call but no WhatsApp. |
| Payment page | PARTIAL | 3-step UI with verified prices; no order store, no gateway, no review step, no status page. |
| Admin | PARTIAL | Single password, status + notes only; no overview, assignment, follow-ups, attempts, export, roles or audit. |
| Database | PARTIAL | Private Vercel Blob for leads only. No order records. |
| Notifications | PARTIAL | Admin email/webhook for consultation/service enquiries only. |
| Analytics | NOT IMPLEMENTED | No GA4, no events, no UTM capture, no report. |
| SEO | PARTIAL | Titles, canonicals, sitemap, robots, breadcrumbs present; 1 duplicated title + descriptions copied from the source; some pages without a description; no Service schema. |

## 2. Features implemented

**Lead capture (every form now creates a stored lead with an enquiry ID)**
- One lead model for 5 kinds: on-call consultation, service enquiry, callback, free-service request, shop enquiry.
- Each lead records: consent (exact wording + time), referring page, landing page, external referrer host, UTM source/medium/campaign/term/content (first touch per session), requested service/consultation type, preferred date/time when given.
- Consultation page: optional "Consultation type" (from published services) and optional email for an acknowledgement.
- Callback form (name, phone, service of interest, consent) on the homepage, contact page, prediction pages and in a floating "Request a callback" dialog on every page. No preferred-time field: the business has not published callback hours.
- Prashna Kundli: "Question related to ?" with the 5 categories from astro-raj.com, email (the reply goes by email), one free question per email per day (as published). Stays free; optional consultation link after submitting.
- Tarot: number of cards + question + email; after submitting, an optional link to pay INR 500 × cards (the price on tarot-card-readings.php), pre-filled with the enquiry ID.
- Daily Horoscope: request form (zodiac sign + question, email).
- Shop: catalogue notice kept, no products/prices/cart; WhatsApp order enquiry per category, email order enquiry (order@astro-raj.com), product enquiry form.
- Protection: server-side validation of every field and of service names, required consent, hidden honeypot, minimum fill time, per-IP rate limit, 10-minute duplicate guard (same ID returned), double-click guard.

**Contact actions** — hero Call / WhatsApp / Explore Services; floating callback + call + WhatsApp (desktop); mobile bottom bar now Home · Request · Categories · WhatsApp · Call; service pages send WhatsApp text "Hello Astro Raj, I would like to enquire about <service>." The site never claims a WhatsApp message was sent.

**CRM** (`/admin/leads`, details in §4) · **Payments** (§5) · **Performance report** (`/admin/report`, §6) · **Activity log** (`/admin/activity`).

**Notifications (Resend email, transactional only)** — admin email for every new lead of every kind; acknowledgement to the customer only when they gave an email and consent; customer + admin email after a *verified* payment; customer + admin email for a failed payment; optional JSON webhook copy. No WhatsApp messages are sent (no approved WhatsApp Business API).

**SEO** — unique title and meta description on all 71 sitemap URLs (copied source titles now fall back to the page's own heading/first paragraph); self-referencing canonicals; `Service` JSON-LD on service and free-service pages (name, description, provider — no prices or ratings); breadcrumbs kept; admin, payment status and test pages are `noindex`; robots disallows `/admin/` and `/api/`. No URLs changed, so no redirects were needed.

**Analytics** — GA4 loads only when `NEXT_PUBLIC_GA_ID` is set. Events: `view_service`, `click_call`, `click_whatsapp`, `form_start`, `form_submit`, `callback_request`, `view_payment`, `begin_checkout`, `purchase`, `free_service_start`, `free_service_complete`, `shop_enquiry`. Submit events fire only after the server confirms the save; `purchase` only after the server reports a verified payment. Parameters pass an allow-list (service, form, page path, link location, value, currency, transaction id) — names, phones, emails and messages can't be sent.

**Design** — premium light theme kept; service cards gained Explore Services / Enquire Now with a lift on hover; refined consent checkbox and dialogs with motion; existing motion system unchanged (motion audit 20/20).

## 3. Consultation booking workflow

1. Visitor clicks **Request On-Call Consultation** (hero, consultation section, header, mobile bar).
2. Fills name, mobile, main concern, optional type/email/date/time/message, ticks consent.
3. Server validates, rejects spam, checks duplicates, saves the lead (status **New**) with page + UTM, then notifies the administrator by email (and webhook if set) and acknowledges the customer if an email was given.
4. Success is shown only after the server returns the enquiry ID: "Request received. Astro Raj will call you back to confirm a time." — never "confirmed".
5. Staff call the customer, record the attempt, and set **Availability Confirmed** only once a time is agreed. No calendar or slots are shown anywhere.

## 4. Lead CRM workflow and admin dashboard

- **Overview** (from stored records): total, new, contacted, follow-ups due, converted, not converted — each card filters the table.
- **Table**: enquiry ID, submitted, customer, phone, service, concern, source page, campaign, status, assigned staff, follow-up date. Search (ID, name, phone digits, service, text) and filters (status, type, service, assignee, campaign, follow-ups due).
- **Detail panel**: all fields incl. consent and attribution; call / WhatsApp / email buttons; status (New, Contacted, Follow-up Required, Availability Confirmed, Payment Pending, Converted, Not Converted); assign team member; follow-up reminder date; record contact attempts (channel + outcome + note); internal notes; full change history.
- **Export**: CSV of the current filter (owner/manager only), formula-injection safe, logged.
- **Roles**: owner (`ADMIN_PASSWORD`, everything), manager (leads, export, report, payments), staff (view/update leads only). Staff accounts in `STAFF_ACCOUNTS` as scrypt hashes (`scripts/hash-password.mjs`). Signed, httpOnly, SameSite=Strict sessions (8 h); login rate-limited; removed accounts lose access immediately.
- **Activity log** (owner): sign-ins, failed sign-ins, exports and every lead change, with enquiry IDs but no customer data.
- Payment events update the linked enquiry: Payment Pending when a payment starts; a "Verified payment" note when the provider confirms it.

## 5. Payment workflow

Choose (consultancy session ₹500 · tarot ₹500 per card · other amount — all from astro-raj.com) → Your details → **Review & pay** (summary of item, amount, customer, enquiry ID; edit link) → Pay → provider → server verification → **status page** (`/payment/status`), which polls the server and shows "Payment confirmed" only for a verified payment, "Waiting for confirmation" otherwise, and a failed state with retry.

Modules: checkout UI (`components/checkout`) · order creation with server-side price (`/api/orders`) · provider adapters (`lib/payments/adapters`) · checkout signature verification (`/api/payments/verify`) · webhook verification (`/api/payments/webhook`) · transaction records (`lib/payments/order-store.ts`) · customer status (`/api/orders/[id]`, needs the order's secret token, returns no personal data). Paid orders are never downgraded by a later failure event; duplicate events are ignored.

**Gateway: BLOCKED.** astro-raj.com says "payment gateway" without naming one. A Razorpay adapter is implemented and tested against a local stand-in API but is inactive. Bank transfer / NEFT / Paytm remain on the page; account numbers and IFSC still need client confirmation.

## 6. Performance report (`/admin/report`, 7/30/90/365 days)

From records: total enquiries, consultation / callback / service / free-service / shop counts, converted, enquiry→converted rate, lead source (UTM or referrer or direct), pages that generated enquiries, service-wise enquiries/open/converted, verified payments, **actual revenue = sum of verified payments only**, payments started/failed, payment conversion.
From GA4 Data API (when connected): website visitors, service page visits, WhatsApp clicks, phone clicks, top service pages, visitor→enquiry rate. Until `GA4_PROPERTY_ID` + `GA4_SERVICE_ACCOUNT_JSON` are set these show "—" with "Not connected".

## 7. Database / storage changes

Same private Vercel Blob store (already linked to the project); no destructive migration. Existing leads are read with safe defaults.
- `leads/<id>.json` — extended lead (kind, email, details, consent, source, assignedTo, followUpAt, contactAttempts, history).
- `orders/<uuid>.json`, `order-refs/<hash>.json` — transaction records and provider-reference index.
- `audit/<time>-<rand>.json` — admin activity.
- `dedupe/<hash>.json`, `quota/<hash>.json` — duplicate guard and Prashna daily limit (hashes only, no personal data).
Local development/tests use the same layout as JSON files under `LEADS_FS_DIR`.

## 8. Files changed

New: `src/lib/store/docs.ts`, `src/lib/notify.ts`, `src/lib/security.ts`, `src/lib/forms/{options,services,steps}.ts`, `src/lib/leads/filter.ts`, `src/lib/admin/{audit,report}.ts`, `src/lib/analytics/{client,ga4-report}.ts`, `src/lib/payments/{order-store,effects}.ts`, `src/lib/payments/adapters/{razorpay,mock}.ts`, `src/components/analytics/Analytics.tsx`, `src/components/layout/CallbackButton.tsx`, `src/components/checkout/PaymentStatus.tsx`, `src/app/admin/{AdminGate.tsx,layout.tsx}`, `src/app/admin/{report,payments,activity}/page.tsx`, `src/app/api/admin/leads/export/route.ts`, `src/app/api/orders/[id]/route.ts`, `src/app/api/payments/{verify,test-complete}/route.ts`, `src/app/payment/status/page.tsx`, `src/app/payment/test-gateway/*`, `scripts/hash-password.mjs`, `qa/growth-test.py`, `qa/razorpay-test.mjs`.
Changed: `src/lib/leads/{types,store}.ts`, `src/lib/admin/auth.ts`, `src/lib/payments/{types,index}.ts`, `src/lib/seo.tsx`, `src/app/api/{enquiries,leads,orders,admin/leads,admin/session,payments/webhook}/route.ts`, `src/app/{layout,page}.tsx`, `src/app/{contact,store,payment,request-consultation}/page.tsx`, `src/app/admin/leads/*`, `src/components/{enquiry/EnquiryForm,checkout/Checkout,content/ContentPage,home/Hero,layout/FloatingContact,layout/MobileTabBar}.tsx`, `.env.example`, `qa/{functional,tabbar-test}.py`.
Removed: `src/lib/leads/{blob-store,fs-store}.ts` (replaced by the document store), `qa/enquiry-test.py` (superseded by `qa/growth-test.py`).

## 9–10. Screenshots

`docs/screenshots/growth/` — desktop (1440) and mobile (390): home, request consultation, service enquiry, Prashna Kundli, shop, callback dialog, payment confirmed, admin enquiries, lead detail, performance report, payments; plus desktop payment review. Screenshots use local test data (test names and `example.com` emails), not real customers.

## 11. Test results (4 Dec 2026, local production build)

| Check | Result |
|---|---|
| ESLint | PASS (0 problems) |
| TypeScript `tsc --noEmit` | PASS |
| `next build` | PASS |
| `qa/growth-test.py` — lead capture, CRM, payments (mock gateway), analytics, SEO | **31/31 PASS** |
| `qa/razorpay-test.mjs` — Razorpay adapter vs local stand-in API | **6/6 PASS** |
| `qa/functional.py` (no gateway configured, as on Vercel) | **26/26 PASS** |
| `qa/tabbar-test.py` | **11/11 PASS** |
| `qa/footer-test.py` | **10/10 PASS** |
| `qa/qa.py` — 72 routes, 71 internal links, images, one H1, no overflow at all viewports | PASS (only the intentional 404 test URL is non-200) |
| `qa/motion-audit.py` | **20/20 WORKING** |

Growth suite covers: required fields + consent; consultation saved with type, page, landing page, UTM, consent; GA4 events after server confirmation with no personal data; duplicate guard; honeypot / too-fast / missing consent / unknown service rejected; rate limit 429; service form preselect + WhatsApp prefill; homepage "Enquire Now" → service form; homepage and floating callbacks (Escape closes); Prashna categories, email, daily limit, consultation CTA; tarot → payment link; daily horoscope; shop (no cart/prices, WhatsApp, email, form); call/WhatsApp click events; one admin email per enquiry, acknowledgements only with email; admin 401/403 + noindex; wrong password; staff role limits; overview = stored records; contact attempt, assignment, follow-up, notes, status + history; follow-ups due, phone search, type filter; CSV export; payment journey with review at server price ₹1,500; redirect alone ≠ paid; forged webhook 401, token-protected status, client amount ignored; verified payment → paid + reference + purchase event + emails + enquiry note; failed payment state + email; report revenue = verified only, GA4 "not connected"; payments admin; activity log; all 71 sitemap URLs unique title/description + canonical; Service + Breadcrumb JSON-LD; robots.

**NOT TESTED**: real GA4 delivery and the GA4 Data API report (no property/credentials); real Razorpay (no account; adapter tested against a stand-in); real Resend delivery (tested against a stand-in API); Safari/WebKit (not installable in this environment); the live preview's forms (not submitted, to keep test leads out of the real store).

Running the tests: build, then start with `LEADS_FS_DIR=/tmp/astro-leads ADMIN_PASSWORD=local-test-only-pw STAFF_ACCOUNTS=<priya staff / manoj manager entries> RESEND_API_KEY=re_test_dummy LEADS_NOTIFY_EMAIL=admin@example.com RESEND_API_URL=http://localhost:3201/emails FORM_RATE_LIMIT=40 PAYMENT_PROVIDER=mock PAYMENT_MOCK_ALLOW=1 PAYMENT_MOCK_SECRET=local-mock-secret npx next start -p 3100`, with a stand-in email server on :3201.

## 12. Missing credentials / configuration (Vercel → astro-raj.com → Environment Variables)

| Variable | Needed for | Status |
|---|---|---|
| `BLOB_READ_WRITE_TOKEN` | lead, order and audit storage | Set |
| `ADMIN_PASSWORD` (+ optional `ADMIN_SESSION_SECRET`) | admin sign-in | **Missing** — admin is disabled |
| `STAFF_ACCOUNTS` | manager/staff logins | Optional |
| `RESEND_API_KEY`, `LEADS_NOTIFY_EMAIL`, `LEADS_NOTIFY_FROM` (verified domain) | all email notifications | **Missing** |
| `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | online payment | **BLOCKED** — gateway not chosen |
| `NEXT_PUBLIC_BANK1/2_ACCOUNT_NO`, `_IFSC`, `NEXT_PUBLIC_PAYTM_DETAILS` | bank-transfer details | Missing (shown as "available on request") |
| `NEXT_PUBLIC_GA_ID` | GA4 events | Missing |
| `GA4_PROPERTY_ID`, `GA4_SERVICE_ACCOUNT_JSON` | traffic figures in the admin report | Missing |
| `NEXT_PUBLIC_SITE_URL` | admin links in emails, canonical URLs | Not set (defaults to https://www.astro-raj.com) |

## 13. Client approvals required

1. **Payment gateway** — which provider (Razorpay adapter ready) and its keys; confirm bank account numbers, IFSC and Paytm details.
2. **Tarot pricing** — astro-raj.com calls the reading both "free" and "INR 500 per card". The site shows the request as free to send and the payment link as optional; please confirm.
3. **Prashna Kundli** — the source promises an answer "within a minute"/"instantly"; answers are prepared by a person. The new form says the reply is sent by email and does not repeat the timing claim. Confirm wording, and the one-question-per-day rule per email address.
4. **Contact consent text** and the privacy policy wording it links to.
5. **Callback hours** — no published hours, so callback forms ask for no preferred time and promise no response time.
6. **Shop catalogue** — products, prices and stock to enable product-level enquiries/ecommerce; until then categories only.
7. **Staff accounts and roles** for the CRM; email address that should receive notifications.
8. **GA4 property** (new or existing) for events and the report.
9. Existing source text inconsistencies already flagged in `docs/CONTENT-INVENTORY.md` (USA fax area code, Prashna page phone numbers).

## 14. Preview

Pushed to `main` of `Hackerboy19/astro-raj.com`; Vercel builds the development site https://astro-rajcom.vercel.app/ (the project's own `.vercel.app` domain). astro-raj.com DNS unchanged.
