# Admin and CMS gap analysis

Based on the code on `astro-raj-v2`. "Done" means it works end to end and is tested.

## What the admin already has
Sign-in with three roles (owner, manager, staff) and signed session cookies, an enquiry CRM (statuses, assignment, notes, follow-up date, contact attempts, history, CSV export), a payments and orders list, a performance report with a day range, an activity log, rate limiting, and `noindex` on all admin pages. Data lives as JSON documents on private Vercel Blob (`src/lib/store/docs.ts`), with a filesystem version for tests.

## Module status
| Module | Status |
|---|---|
| 1 Dashboard | Report exists with a day range. Charts, appointment figures and a line-by-line check of each KPI are not done |
| 2 Website CMS | **Started: home page FAQs are editable with draft, publish and restore.** Other pages and sections are still in code |
| 3 Media library | Not built. Images are files in `public/media` |
| 4 Shop management | Not built. Products are defined in code |
| 5 Orders | Orders list exists. Shipping status, refunds, invoices and CSV export are missing |
| 6 Enquiry CRM | Mostly done. Missing: Excel export, reminder list, per-customer history. Status names differ from your list |
| 7 Appointments | Not built. No availability data exists |
| 8 Blog | Not built |
| 9 SEO settings | Not built. Metadata is set in code |
| 10 Security | Roles, rate limiting and audit log exist. Missing: Content Manager and Shop Manager roles, upload validation, CSRF review |
| 11 Database | JSON documents, not SQL tables (see below) |
| 12 Admin UI | Existing tabs work. Dashboard charts and modals are not built |
| 13 Testing | `qa/cms-test.mjs` covers the FAQ module. Existing suites still pass |

## Decisions needed before the next modules
1. **Database.** The current store has no queries, joins or transactions. A booking can still be made safe by creating one document per slot that refuses to overwrite, but stock counts, orders and reports are better in Postgres (for example Neon through Vercel). Say which you want.
2. **Roles.** Proposed: owner = Super Admin, manager = Sales/Inquiry Manager, plus new Content Manager and Shop Manager roles.
3. **Images.** Uploads need a public Vercel Blob store, which is separate from the private store used for leads.
4. **Shop data.** Which products, categories, prices and stock numbers should be loaded first? I won't invent them.

## Suggested order
Media library, page sections for the home page, product management, appointments with availability, blog, per-page SEO.

## Guide: editing home page questions
1. Sign in at `/admin` and open **Website content**. Only owner and manager accounts see it.
2. Edit a question or answer, tick or untick **Show on site**, and use **Move up** and **Move down** to reorder. **Add question** and **Remove** change the list.
3. **Save draft** keeps your work private. **Publish** makes it live on the home page right away.
4. To go back, open **Earlier published versions** and click **Restore to draft**, then publish.
Two people saving at once will overwrite each other, so only one person should edit at a time.
