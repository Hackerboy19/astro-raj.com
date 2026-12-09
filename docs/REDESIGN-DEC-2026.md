# Astro Raj — Editorial Redesign & Trust-First Experience

Date: 9 December 2026 · Repository: `Hackerboy19/astro-raj.com` · Preview: https://astro-rajcom.vercel.app/
Covers two briefs sent together: **Premium Creative Redesign & Conversion Experience** and **Trust-First Website Design & Client Acquisition**.
Light theme kept. URLs unchanged. Single business, no marketplace layout. Official domain and DNS untouched.

## 1. Design & trust audit of the previous version (before)

Screenshots: `docs/screenshots/redesign/before/` (desktop 1440 and mobile 390: home, service, Prashna, services index, contact).

| Area | Finding |
|---|---|
| Hero | Headline "Raise your …" with a rotating word did not say what the business offers; the offering appeared in a smaller line below. Generic two-column template; decorative zodiac wheel behind the portrait. |
| Repetition | "On-call astrology consultation" heading + paragraph repeated in the hero and again in section 2; 5-step list repeated on the request page. |
| Founder / trust | The founder appeared only as a small caption card; no "who provides this" section on the homepage. |
| Service cards | Four identical rounded cards using source banners with text baked into the images (loud colours, stock people). |
| Prashna section | Dark brown block with two long paragraphs and a banner with baked-in text; conditions (free, one per day, email reply) buried in prose. |
| Testimonials | Narrow carousel cards; all four quotes are about cricket predictions but were not labelled as such. |
| Callback form | Dropdown of ~25 services; no concern field required; floating "Request a callback" pill overlapped the hero portrait. |
| Footer | Six crowded columns, long link lists, accordion on phones. |
| Inner pages | Every page used the same pale header + same sidebar; the lead image was repeated in the body; the intro repeated the first paragraph. |
| Content integrity | The Prashna Kundali page carried three "reviews" naming another website (akashvaani.com). |
| Payment | Page claimed "payment gateway" was accepted while no gateway is configured. |
| Newsletter | Footer sign-up was not stored anywhere (answered "not connected"). |

## 2. Creative direction — "Editorial Vedic"

Warm ivory paper, sandstone surfaces, deep-brown type, terracotta only for actions, antique gold only for hairlines and numerals. Cormorant Garamond set large with italic emphasis; Inter for reading. Asymmetric 12-column compositions: a narrow left column carries a numbered section marker (01–06, italic numeral + gold hairline), the wide column carries the content. Hairline rules and numbered lists replace card grids; images sit in a sandstone mat ("plate") so the original astro-raj.com banners read as source material rather than design. Only genuine photography of the founder is used large. Motion is slow, eased and purposeful.

## 3. Homepage (rebuilt)

1. **Introduction** — "Vedic astrology guidance, *on a call.*" with identity line (Astro Raj · Astrologer and Vastu Consultant · Jaipur), who started it (Mr. Rajesh Agarwal), how it works in one sentence, **Request a Consultation**, Call Now, WhatsApp Now. Founder portrait in an arch mask with an offset sandstone frame, drawn gold arch and caption.
2. **01 About Astro Raj** — who provides the service (from about-us.php / index.php), practice and office address, the founder on a call (genuine photo), link to About.
3. **02 How a consultation works** — three stages (Submit your request · Confirm availability · Connect by phone) on a drawn line; "a request is not an appointment"; **fee transparency**: INR 500 per consultancy session, paid before the session (stated on astro-raj.com); what we ask (no birth details needed).
4. **03 Services** — editorial index of four groups (Indian Astrology, Vastu Consultancy, Career Astrology, Relationship Solutions) with one-line descriptions shortened from each page; hovering a row reveals that page's original image in a framed plate; Explore / Enquire Now; View All Services.
5. **04 Free services** — Prashna Kundli spotlight with its conditions as a three-part spec (Free · One question per day · Reply by email), Ask Your Free Question, optional consultation link; Tarot (free to request, INR 500 per card listed) and Daily Horoscope.
6. **05 Customer feedback** — one quote at a time, large, labelled "From prediction customers" (all published feedback is about predictions), verbatim, no ratings/photos, 4 unique quotes.
7. **06 Request a callback** — two columns on deep brown: phone, WhatsApp, email, address | short form: name, mobile, concern, optional topic chips (4, not a 25-item dropdown), optional preferred time to call, consent.
8. **Footer** — rebuilt: brand + newsletter, Explore, Help, Contact (phones, WhatsApp, email, address, social icons), separate copyright bar.

## 4. Inner pages

- **Service pages** — four hero compositions in one system, chosen by section and position so neighbours differ: *split* (title + original image in offset plate), *band* (title over a wide cropped image band), *free* (title + terms panel), *notice* (text-led for remedies/predictions). Opening paragraph becomes the hero intro and is not repeated; hero image not repeated in the body. New **"How to request …"** panel: what you send, how Astro Raj responds, fee as stated on astro-raj.com (other prices not listed → "ask on the call"). Short enquiry form (3 fields + consent). **Related services** with framed images.
- **Section indexes** (/services, /free-services, /remedies, /predictions) — editorial two-column list with framed thumbnails instead of card grids.
- **About** — dedicated page: founder portrait, the source About text quoted verbatim and labelled "from astro-raj.com", practice/office/phone/email, Astro-Raj group businesses (opening sentence of each only), contact strip.
- **Request a Consultation** — form in a panel with topic chips; "Before you send" panel: what you are requesting, what we need, how availability is confirmed, after confirmation (fee), how your details are handled (link to privacy policy).
- **Payment** — page text and options now reflect what is actually available: with no gateway configured, Online payment shows "Not available yet" and bank transfer is preselected.
- Shared editorial page header on contact, store, reviews, payment, privacy, disclaimer.

## 5. Motion system (measured — `qa/motion-audit.py`)

| Motion | Result |
|---|---|
| Hero headline line-by-line reveal | WORKING (94px → 0, staggered) |
| Portrait arch image-mask reveal | WORKING |
| Portrait gentle scale-in (1.12 → 1) | WORKING |
| Gold arch SVG draws in | WORKING |
| Scroll parallax on portrait frame (GSAP ScrollTrigger, fine pointer only) | WORKING |
| Sticky header transformation | WORKING |
| Dropdown transition | WORKING |
| Scroll-triggered section reveal | WORKING |
| Animated process divider (line draws) | WORKING |
| Staggered service index entrance | WORKING |
| Service index hover: arrow fills/rotates, image-mask swap | WORKING |
| Testimonial cross-fade | WORKING |
| Link underline draw | WORKING |
| Social icon hover | WORKING |
| Form focus transition | WORKING |
| Selection state (topic chips, aria-pressed) | WORKING |
| Loading and success feedback (success only after server ID) | WORKING |
| Service hero image-mask reveal | WORKING |
| Page title word stagger | WORKING |
| prefers-reduced-motion: all 34 animated elements fully visible | WORKING |

20/20 in two consecutive runs. One earlier run read the headline after its animation had already finished (measurement timing), reported honestly as 19/20 at the time.

## 6. Enquiry, CRM, payment, privacy (trust brief §4–5)

Unchanged and re-tested from the 4 Dec work: every form saves a lead with an enquiry ID, consent, source page and UTM; admin CRM with roles (owner/manager/staff), statuses New → Contacted → Follow-up Required → Availability Confirmed → Payment Pending → Converted/Not Converted, notes, follow-ups, contact attempts, CSV export, activity log; payments marked paid only after server-side signature verification; analytics events carry no personal data. New in this round:
- Callback form records an optional **preferred time to call** (Any time / Morning / Afternoon / Evening) — a preference, not a booking.
- **Newsletter sign-ups are now stored** privately (`subscribers/<hash>.json`) before "subscribed" is shown; rate-limited.
- Privacy: "Your details" explanation on the request page; forms state that details are used only to respond; customer records restricted to signed-in staff.
- Content integrity: the three akashvaani.com "reviews" are no longer shown on the Prashna Kundli page.

## 7. Files

New: `src/components/home/{ServiceIndex,ProcessLine,FeedbackQuotes}.tsx`, `src/components/decor/SectionLabel.tsx`, `src/components/content/DetailHero.tsx`, `src/components/layout/SocialIcons.tsx`, `docs/REDESIGN-DEC-2026.md`, `docs/screenshots/redesign/**`.
Rewritten: `src/app/page.tsx`, `src/components/home/Hero.tsx`, `src/components/layout/Footer.tsx`, `src/components/content/{ContentPage,PageHero}.tsx`, `src/app/about/page.tsx`, `qa/motion-audit.py`, `qa/footer-test.py`.
Changed: `src/components/content/{SectionRoutes,BlockRenderer}.tsx`, `src/components/enquiry/EnquiryForm.tsx` (topic chips, call time), `src/app/request-consultation/page.tsx`, `src/app/payment/page.tsx`, `src/components/checkout/Checkout.tsx`, `src/app/api/{enquiries,leads}/route.ts`, `src/components/layout/CallbackButton.tsx` (not on home/contact/request pages; phones and tablets only), `src/app/globals.css` (`link-underline`), `qa/{functional,growth-test}.py`, `package.json` (+ `simple-icons`).
Removed: `src/components/layout/FooterNav.tsx`, `src/lib/forms/steps.ts`.

## 8. Test results (9 Dec 2026, local production build)

| Check | Result |
|---|---|
| ESLint, TypeScript, `next build` | PASS |
| `qa/growth-test.py` — leads, CRM, payments (test gateway), analytics, SEO | 31/31 PASS |
| `qa/razorpay-test.mjs` | 6/6 PASS |
| `qa/functional.py` (no gateway, as on Vercel) | 26/26 PASS |
| `qa/tabbar-test.py` | 11/11 PASS |
| `qa/footer-test.py` (6 viewports + links) | 7/7 PASS |
| `qa/qa.py` — 72 routes, 71 internal links, images, one H1, overflow | PASS (only the intentional 404 test URL is non-200) |
| 14 key pages × 7 viewports (1920, 1440, 1366, 768, 390, 375, 360): horizontal overflow and page errors | PASS (98 combinations, none) |
| `qa/motion-audit.py` | 20/20 WORKING |

**NOT TESTED:** Safari/WebKit (cannot be installed here); real devices (vivo, iPhone); live-site form submissions (avoided so no test leads reach the real store); Lighthouse scores (not run); automated colour-contrast scan. Token pairs computed: brown on ivory 13.0:1, muted on ivory 5.0:1, muted on sand 4.5:1, button text on terracotta 5.1:1, light text (55%) on deep brown 5.3:1; the gold section numeral on deep brown is 3.9:1 and is decorative (hidden from assistive tech).

## 9. Remaining items / client approvals

1. **About text** — astro-raj.com says "from last 18 years" and "India's biggest and most trustworthy online Astrologer". Shown only as a labelled quote on About; not used as homepage claims. Confirm the years (the page is undated) and whether to keep the superlatives.
2. **Customer feedback** — all published feedback is about cricket predictions. Genuine consultation feedback (with permission) would strengthen trust.
3. **Prashna page reviews** naming akashvaani.com are hidden — confirm removal from the official site too.
4. **Phone 8696990933** appears on the Prashna page source but not on the Contact page — confirm.
5. **Photography** — only two genuine photos of the founder exist (800 px). Higher-resolution portraits and office photos would let the hero and About go larger without softness.
6. **Service images** — source banners have text baked in; replacement photography would improve service pages.
7. Earlier open items still stand: payment gateway choice (BLOCKED), bank details, Resend email and admin password in Vercel, GA4, tarot free vs INR 500, callback hours, consent/privacy wording.
