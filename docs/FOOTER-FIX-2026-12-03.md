# Footer rebuild and layout audit — 3 Dec 2026

No screenshot came through with the brief (only the text file), so the problem was reproduced
directly: the site was loaded at 1920 × 1080 and the footer measured in the DOM.

## 1. Footer problems identified

Measured at 1920px, before the fix:

| Measurement | Before |
|---|---|
| Footer grid children | 6 |
| Column tracks | 6 equal tracks of 169px |
| Column spans requested | **7** (brand spanned 2, the rest 1 each) |
| Rows the grid actually produced | **2** |
| Footer height | 963px |

**Root cause: the grid asked for seven spans in six tracks.** The brand block carried
`xl:col-span-2` on an `xl:grid-cols-6` grid, so the sixth child — Get in touch — was pushed onto a
second row. That left a large empty region to its right and orphaned the contact details beneath the
newsletter, which is exactly the "narrow, poorly balanced, visually unfinished" look described.

Secondary problems, all confirmed by measurement or screenshot:

- Content container capped at 1240px, leaving 680px of unused width on a 1920px screen.
- 169px tracks forced two-line wraps on "Indian Astrology Services", "Health Problem Solutions" and
  "Commodity Market Prediction", and broke the email mid-word as `consultant@astro-ra / j.com`.
- Social links were text pills that wrapped onto three rows.
- No mobile treatment: every group was fully expanded, making the footer very long on a phone.

## 2. Footer changes implemented

- **Grid corrected to exactly six proportional tracks**, `1.3fr 0.85fr 1.1fr 0.9fr 1.15fr 1.35fr`, so the
  track count matches the child count and nothing wraps to a second row. Wider tracks go to the blocks
  with the longest labels.
- **Container widened to 1360px** with `lg:px-10`, inside the brief's 1280–1400px range, and applied to
  `container-x` so the header, page content and footer share one width.
- **Social moved under the brand** and set as a wrapped two-line list. It belongs with the brand, and it
  balances the two outer columns — the brand column no longer ends in a void.
- **Mobile accordions.** The four link groups collapse on phones behind buttons carrying `aria-expanded`
  and `aria-controls`; they render expanded on the server, so the links are always in the document.
  Touch targets are at least 44px.
- **Mobile order** follows the brief: brand and newsletter, then contact, then the collapsible groups.
- **Refinements:** hairline separators, a hover rule that grows on each link, an arrow that fades in on
  social links, email set to `break-words`, and a separate bottom bar for copyright and policies.

Result at 1920px: **one row, six filled columns, zero trailing gap, height 963px → 627px.**

## 3. Header

Header and footer containers now measure identically (1360px at both 1920px and 1440px), so the logo
and the footer brand line up on the same left edge. Sticky behaviour, dropdowns, the active indicator
and the mobile drawer were re-tested and pass.

**The small vertical element beside the logo is not a site defect.** It does not exist in the DOM —
enumerating every element inside and around the brand link returns only the emblem, the name and the
tagline — and it never appears in independent browser screenshots of the same page at the same width.
It is an artefact of the preview pane the screenshot was taken in. No change was made.

## 4. Animations verified in a real browser

Sticky header transition, active-nav indicator, dropdown and drawer transitions, hero staggered
heading, image-mask entrance, GSAP portrait parallax and scale, decorative zodiac SVG draw and
scroll rotation, CTA arrow movement, scroll-triggered reveals, staggered cards, card image zoom,
border and shadow transitions, card arrows, carousel with swipe and pagination, footer entrance,
footer link and social hovers, newsletter focus animation and the mobile accordion. All exercised by
automated checks rather than assumed from the presence of a library. `prefers-reduced-motion` is
respected: entrance animations resolve to their final state with no movement.

## 5. Responsive results

| Width | Footer rows | Trailing gap | Horizontal overflow | Result |
|---|---|---|---|---|
| 1920 | 1 | 0px | 0 | PASS |
| 1440 | 1 | 0px | 0 | PASS |
| 1366 | 1 | 0px | 0 | PASS |
| 768 | 4 (2 columns) | 0px | 0 | PASS |
| 390 | 6 (stacked, accordions) | 0px | 0 | PASS |
| 360 | 6 (stacked, accordions) | 0px | 0 | PASS |

Smallest footer font size is 13.1px. All 26 internal footer links return 200; all 5 social links open
in a new tab with `rel="noopener noreferrer"`.

## 5b. Mobile bottom navigation bar

Added a fixed bottom tab bar on phones (under 768px), in the style of the reference site.
Five tabs, each at least 44px tall, with the current page marked `aria-current="page"` and set in
terracotta:

| Tab | Destination |
|---|---|
| Home | `/` |
| About | `/about` |
| Categories | opens the existing menu drawer |
| Contact | `/contact` |
| Call Us | `tel:+91-9772013999` |

Calling is how this business actually takes bookings, so the number is a permanent tab rather than
something to scroll for. "Categories" and the header menu button share one piece of state through a
small React context, so either one opens and closes the same drawer and both report the same
`aria-expanded`. The floating call button is now desktop-only — the bar carries it on phones — and the
WhatsApp button sits above the bar. Page content and the footer's bottom row are padded clear of it,
with `env(safe-area-inset-bottom)` respected on notched phones. Hidden from 768px up, where the
hamburger and the header Contact button are already available.

Eleven automated checks cover it: position and width, touch targets, staying fixed while scrolling,
the drawer opening and closing from either control, state sync between the two controls, active-page
marking, destinations resolving, no overlap with the footer or the WhatsApp button, no duplicate call
button, and correct hiding at tablet and desktop.

## 6. Files modified

`src/components/layout/Footer.tsx` (rebuilt), `src/components/layout/FooterNav.tsx` (new),
`src/app/globals.css` (container width), `src/components/layout/MobileTabBar.tsx` (new),
`src/components/layout/MobileNavContext.tsx` (new), `src/components/layout/Header.tsx`,
`src/components/layout/FloatingContact.tsx`, `src/app/layout.tsx`.

## 7. Build and test results

Lint PASS · TypeScript PASS · production build PASS · 26 functional checks PASS · 11 tab-bar checks
PASS · 6 footer-width checks PASS · 71 routes, 70 internal links, six viewports with no horizontal
overflow and no console errors · CLS 0 · 418 KB total.

## 8. Remaining issues

- **Newsletter has no backend.** Submitting returns an honest "Online submissions are not connected yet"
  until `LEADS_WEBHOOK_URL` is set. Reported rather than faked.
- **Social links use names, not brand glyphs.** Reproducing the platforms' logos is avoided; each link
  carries an external-link arrow on hover instead. Say the word if the client wants official icon assets.
- Shop catalogue, bank details, payment gateway and the Interior Designer page content remain
  outstanding client dependencies.
