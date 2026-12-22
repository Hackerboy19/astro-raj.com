# Audit for the V2 branch

Branch `astro-raj-v2`. Nothing here was deployed or pushed.

## Existing functionality (reuse, do not rebuild)
| Area | What exists |
|---|---|
| Payments | Provider registry (`src/lib/payments`), Razorpay adapter, mock gateway for tests, order, verify and webhook routes, server-side prices from `catalog.ts` |
| Admin | Sign-in session route, leads, payments, activity log and reports. Roles: owner, manager, staff (`src/lib/admin/auth.ts`) |
| Forms | Enquiry, lead and consultation APIs, shared `EnquiryForm` with validation, consent and success/failure states |
| SEO | `pageMetadata`, `JsonLd`, `organizationSchema`, `breadcrumbSchema`, `serviceSchema`, sitemap, robots |
| Analytics | Client event helper and component, events carry no personal details (checked by `qa/growth-test.py`) |
| Content | Services, free services, predictions, remedies, store, customer feedback, policies |

## Missing features and limits
| Gap | Notes |
|---|---|
| Slot booking | No availability model. Requests are call-backs and are never shown as confirmed. Needs a table, admin management and confirmation emails before shipping |
| Free tools | No Kundli, matching, Panchang or horoscope calculation. Needs a calculation API and its key |
| Hindi and English URLs | No language routes found |
| Paid PDF reports, courses | Not present. No approved prices exist for them |
| Articles | No blog or article store, so the home page links to existing service pages |
| Testimonials | Existing feedback entries come from the current site. Confirm permission before relying on them |
| Founder credentials | None are stated on the site. Supply verified credentials before publishing any |
| Video consultation | Not built |
| Open Graph images | Not reviewed in this pass |

## Database and API dependencies
Storage uses Vercel Blob (`BLOB_READ_WRITE_TOKEN`) or the filesystem (`LEADS_FS_DIR`) for tests. Email uses Resend. Payments use Razorpay.

## Security and performance
- `npm audit --omit=dev` reports 6 vulnerabilities (1 moderate, 5 high). They are not yet triaged.
- Rate limiting exists on the admin session, leads, enquiries and orders routes.
- Payment prices are set on the server.
- Core Web Vitals and Lighthouse were not run in this pass. Fonts and image sizes were not audited.

## Priorities
1. Security investigation of astro-raj.com before any deployment.
2. Triage `npm audit` and run Lighthouse on the Vercel preview.
3. Availability-based booking with admin management.
4. Free tools once an API is chosen.
5. Hindi routes, then articles.

## Needs external credentials
Razorpay test keys and webhook secret, Resend key and verified sender, `ADMIN_PASSWORD`, GA4 ID, astrology calculation API key, bank details, approved prices for any new product.
