> Updated 4 Dec 2026: lead capture, CRM, payments and analytics were extended — see `docs/GROWTH-REPORT.md`, which supersedes the admin and storage sections below.

# On-call consultation and lead management

## Homepage

Reduced to the seven sections in the brief: hero, on-call consultation, four service categories,
Prashna Kundali spotlight, customer feedback, final contact, footer. The long service grid, the
concern directory and the prediction list were removed from the homepage; every one of those pages is
still reachable from the menu, the footer and its section index, and no URL changed.

Homepage transfer dropped from 418 KB to **236 KB**, with CLS 0.

## Request flow

1. **Request a consultation** — `/request-consultation`, or the enquiry form on any service page.
2. **Share your concern** — required field on every form.
3. **Select a preferred time** — optional date and time on the consultation request.
4. **Receive availability confirmation** — Astro Raj contacts the customer.
5. **Connect by phone** — once confirmed.

The wording never claims a confirmed appointment. The success panel says a time is confirmed only once
Astro Raj has spoken to the customer, and no availability or slots are displayed anywhere.

## Forms

| Form | Where | Fields |
|---|---|---|
| Consultation request | `/request-consultation` | Name*, Mobile*, Main concern*, Preferred date, Preferred time, Additional message |
| Service enquiry | every service, free-service and remedy page | Service (pre-selected, not typed), Name*, Mobile*, Your enquiry*, Additional message |
| Call back | homepage final contact section | Name*, Mobile*, What would you like guidance on?*, Additional message |

Prediction pages keep the simpler call-back request, because the source sells those over call and
WhatsApp only.

## Storage

Leads are stored in a **private Vercel Blob store** (`astro-raj-leads`, Mumbai region), one JSON object
per enquiry at `leads/<id>.json`. Private, so the data is only readable with the server-side token —
enquiries hold a name and phone number and must not sit behind a guessable public URL.

`LEADS_FS_DIR` switches to a local JSON-file store for development. Never set it on Vercel.

If neither is configured the API returns 503 with an honest message asking the customer to call. It
never pretends to have saved anything.

## Enquiry ID

Format `AR-XXXX-XXXX`, from a 32-character alphabet with I, O, 0 and 1 removed so an ID read out over
the phone is not misheard. Shown to the customer with a copy button, and is the key in the admin list.

## Lead record

Enquiry ID · name · phone · service requested · concern · preferred date and time · additional message ·
submission date · status · internal notes with timestamps.

Statuses: **New → Contacted → Availability Confirmed → Converted / Not Converted.**

## Admin

`/admin/leads`, excluded from `robots.txt` and marked `noindex`.

Sign-in with `ADMIN_PASSWORD`; the session is an HMAC of that password in an httpOnly, SameSite=strict
cookie lasting 8 hours. The list API and the update API both refuse without a valid session. Admins can
filter by status, change status and add internal notes.

**You need to set `ADMIN_PASSWORD` yourself** in Vercel → Project → Settings → Environment Variables.
It was deliberately not generated here, so that nobody's admin password passes through a chat
transcript. Until it is set, the screen says so plainly instead of letting anyone in.

## Administrator notification

Every saved enquiry notifies the administrator through either or both channels:

- **Email** via Resend when `RESEND_API_KEY` and `LEADS_NOTIFY_EMAIL` are set: subject
  `New enquiry AR-XXXX-XXXX — <service>`, with ID, type, service, name, mobile, concern, preferred date and
  time, message, submission time and a link to Admin → Leads. All values are HTML-escaped.
- **Webhook**: the full lead JSON is POSTed to `LEADS_WEBHOOK_URL` (CRM, Zapier).

A failed notification never reports failure to the customer, because the enquiry was already saved.
Verified on 4 Dec 2026 against a local mock of the Resend API: one email per enquiry, correct recipient,
bearer key server-side only.

## Test results

13 automated checks, all passing, exercising the real store rather than mocks:

validation of the three required fields and phone format · submission returning a well-formed enquiry
ID · the lead actually written to the store with status New and the preferred date and time · service
pre-selected and stored against the right service name · enquiry forms present on service, free-service
and remedy pages · admin list and update APIs refusing without a session · wrong password rejected ·
admin listing real stored enquiries with name, phone and service · status persisted through New →
Contacted → Availability Confirmed · internal note saved and displayed · status filter · no fake
availability wording on the homepage · sign out clearing the session.

Alongside: 26 functional checks, 11 tab-bar checks, 6 footer widths, 72 routes, 71 internal links,
six viewports with no horizontal overflow, CLS 0.

## Outstanding

- `ADMIN_PASSWORD` to be set by the client.
- Resend API key and the notification address to be added in Vercel; the code is ready.
- Shop catalogue, bank details and payment gateway remain outstanding from earlier briefs.
