# Landing-page-design skill audit — 12 Dec 2026

Source: `elayadesign/ai-design-skills`, `skills/landing-page-design/SKILL.md` (MIT).
Fetched and read in full; every rule below is quoted from Part A (strategy) or Part B
(visual system) of that file.

The skill states its own precedence: *"When the user's explicit prompt conflicts with a
rule, the user wins."* The Astro Raj briefs mandate a palette, a typeface pairing, an icon
set and a verified-content rule, so where the skill disagrees with those, the briefs win
and the exception is recorded at the bottom of this file.

The skill is written for building a new single-offer landing page. This is a 72-route
site that has been through six rounds of client review, so it was applied as an audit of
the existing build, not as a regeneration.

---

## Applied

| Rule | What was wrong | What changed |
|---|---|---|
| **B7** base curve | 5 of 51 transitions used `cubic-bezier(0.22,1,0.36,1)`; the other 46 shipped the browser default `ease` | `--default-transition-timing-function` and `--default-transition-duration` set in `@theme`, so every `transition-*` resolves to the base curve at 300ms. Measured: 149 transitions on the homepage, all on the base curve, none on a default |
| **B7** transform/opacity only | The menu icon animated `top`; the footer link rule and the carousel dots animated `width`; four `transition-all` | Menu icon morphs with `translate`/`rotate`; the footer rule holds a fixed width and reveals with opacity + translate (which also removes a hover-time reflow of the label); carousel dots sit on a fixed 28px track and scale on the x axis. No `transition-all` left |
| **B1** no italics | Italic on the hero's rotating word, the lead questions and the pull quotes | Removed; the `600-italic` font file is no longer shipped |
| **B1** type scale | 65 arbitrary font sizes across 36 distinct values (`text-[0.95rem]`, `text-[2.6rem]`, …) | Replaced by named steps. Sans/UI text uses Tailwind's scale; the serif display uses a 9-step 1.2 ramp (`--text-display-1…9`, 20px → 86px) defined in `globals.css`. Serif headings that were on Tailwind steps moved to the display ramp. No arbitrary size remains |
| **B1** no orphaned words | No `text-wrap` anywhere | `balance` on `.display` and prose headings, `pretty` on `.prose-vedic` |
| **B4** flat backgrounds | Four gradient backgrounds: the hero radial wash, the page-hero band, the on-call band, the scroll-progress bar | All flat palette values. The hero's decorative wash was removed outright |
| **B5** hero caps | Heading and sub-heading uncapped | Both capped at 680px; the heading already breaks at the thought ("Raise your" / rotating word) |
| **B9** press state | No `active:` state on any control | `active:scale-[0.98]` on `.btn`, so every button and pill gives physical feedback |
| **B11** tagline reveal | Missing | New `TaglineReveal` component. One IntersectionObserver per word, no scroll listener; words light in reading order with a 40ms per-word step. Measured mid-reveal: 7 distinct colours across 12 words |

### Where the tagline section sits, and what it says

Brief 5 fixes the homepage at exactly seven sections, so the reveal was placed **inside**
the Final contact section rather than added as an eighth.

Its copy is quoted verbatim from the Astro-Raj Group profile on `/about`:

> His motive is to make people able to live a better life.

Nothing was invented. B8 ("Never invent facts") and the brief's own rule agree here.

---

## Already satisfied before this pass

`loading.tsx` is a skeleton shaped like the page, not a spinner (B9). Privacy policy and
disclaimer links sit in the footer, there is a custom 404 and error page, a branded
favicon, a skip link, semantic landmarks, alt text, canonical and Open Graph tags, client
side form validation, and the current nav item is marked (B10). No dead links. 390px was
already clean and still is. Inline, specific error messages; no `window.alert()`.

---

## Deliberately not applied

| Rule | Why |
|---|---|
| **B1** fonts: use Geist/Manrope/Poppins, never Inter; one typeface per site | The brief mandates Cormorant Garamond or Playfair Display for headings and Inter or Lato for body. The brief wins, by the skill's own precedence rule. The two-typeface mandate is also why the type system has two ramps rather than one |
| **B5** gradient hero heading (`#000` → `#666`) | The brief fixes the palette, deep brown `#38291F` for headings. A grey ramp is outside it |
| **B6** icons: Phosphor, Solar or Iconamoon | The brief mandates Lucide. Lucide is not on the skill's banned list |
| **B3** nested radius formula; **B2** spacing table | The current radii are a deliberate response to brief 2 ("avoid excessively rounded generic cards") and spacing is already consistent. Re-tokenising both would churn an approved layout for no visible gain. Flagged, not done |
| **B7** floating translucent nav bar | The sticky flush header is the approved design from briefs 2–4 |
| **A1–A8**, Part A as a whole | Written for a single-offer landing page. This is a multi-page site whose structure, copy and conversion path were set by briefs 1–5 and are drawn from verified `astro-raj.com` content |
| **B8** sample content, invented names and brands | Never applicable here: every fact on this site comes from `astro-raj.com` |

---

## Verification

All suites re-run against this build in a real browser.

| Suite | Result |
|---|---|
| `qa/skill-rules.py` (new) | 14/14 |
| `qa/functional.py` | 26/26 |
| `qa/motion-audit.py` | 20/20 measured working |
| `qa/enquiry-test.py` | 13/13 |
| `qa/footer-test.py` | 6/6 widths, all links |
| `qa/tabbar-test.py` | 11/11 |
| `qa/qa.py` | 72 routes crawled, no broken links or images, no overflow at any viewport, only the intended 404 |
| Core Web Vitals | CLS 0, homepage 235 KB |

### Probes corrected during this pass

Three probes were measuring the wrong thing and have been fixed. They are recorded here
because a green suite is only worth what its probes actually measure.

- `qa/skill-rules.py` split `transitionTimingFunction` on `", "`, which shreds
  `cubic-bezier(0.22, 1, 0.36, 1)` into four fragments. It now splits on commas outside
  parentheses. It also measured small serif text against the display ramp, which starts at
  20px; serif captions and numerals correctly sit on the UI scale.
- `qa/motion-audit.py` tested the footer link rule by measuring its width. That width is
  now fixed by design, so it measures opacity and translate, and additionally asserts the
  width does **not** change (no reflow).
- `qa/functional.py` and `qa/tabbar-test.py` still referenced homepage content that
  brief 5 removed — a "See the services" CTA, an About section with a "Mr. Rajesh Agarwal"
  heading, and an `/about` tab in the mobile bar. Those two probes were **already failing
  before this pass**, at commit `59321eb`; they were not updated when brief 5 landed.
  Retargeted to the current CTA label, the `/about` page, and the `/request-consultation`
  tab.

### Screenshot note

A full-page capture with motion enabled shows blank sections, because scroll reveals have
not run for content below the fold. Captures are taken with `reduced_motion="reduce"`, where
the stylesheet renders every `[data-motion]` block at full opacity. The blank bands are a
capture artifact, not a site defect — the route crawl confirms no broken images.

---

## Still blocked on the client

Unchanged by this pass, carried forward:

- `ADMIN_PASSWORD` is not set, so `/admin/leads` serves "Admin access is not configured".
  To be set in Vercel → Settings → Environment Variables, then redeployed.
- Test lead `AR-UN8S-Q37T` ("Verification Test / Safe to delete") is still in the Blob
  store, to be deleted from the admin once sign-in works.
- Dependabot PR #1 (postcss 8.4.31 → 8.5.23) is open and deliberately unmerged.
- No email provider chosen; webhook delivery via `LEADS_WEBHOOK_URL` is ready.
- Shop catalogue, bank details, payment gateway and order database.
- Legal review of the betting and medical pages and the 19 withheld testimonials.
