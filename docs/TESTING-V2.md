# Testing report for the V2 branch

Run locally on a production build with the settings in `docs/GROWTH-REPORT.md`.

| Check | Result |
|---|---|
| `npm run build`, `tsc --noEmit` | Pass |
| `qa/qa.py` crawl: 72 routes, 6 screen sizes | Only `/does-not-exist` returns 404. No broken links or images, no horizontal overflow, one h1 per page |
| `qa/functional.py` | 26 pass, 0 fail |
| `qa/growth-test.py` (leads, admin, payments, analytics, SEO, rate limits) | 31 of 31 |
| `qa/razorpay-test.mjs` (order, forged and valid signature, webhook) | 6 of 6 |
| `qa/footer-test.py`, `qa/tabbar-test.py` | Pass |
| `qa/motion-audit.py` | Not completed in time |
| Lighthouse, real devices | Not run |

The Razorpay and growth tests need a stand-in mail server on port 3201 that records requests to `/tmp/resend-calls.log`.
Screenshots: `screenshots/home-desktop.png` and `home-mobile.png`.

## V3 re-run (palette, hero copy, five-step journey)
| Check | Result |
|---|---|
| Build, `tsc --noEmit` | Pass |
| Route crawl, 72 routes at 1440, 1366, 768, 390, 375, 360 | Only `/does-not-exist` returns 404. No broken links, images or overflow |
| `qa/functional.py` | 26 pass. The hero button test now looks for "Book a Consultation" |
| `qa/growth-test.py` | 31 of 31 |
| `qa/razorpay-test.mjs` | 6 of 6 |
| Lighthouse, animation frame-rate profiling | Not run |
