# Motion audit — measured, not assumed

Every animation below was exercised in a real Chromium browser and verified by reading computed
styles before and after its trigger. Nothing is listed as working because a library is installed or a
component exists. Re-run with `python3 qa/motion-audit.py` against a running build.

| Area | Animation | Result | How it was measured |
|---|---|---|---|
| Hero | Staggered heading reveal | WORKING | Word spans animate in sequence and settle to `translate: 0` |
| Hero | Rotating headline word | WORKING | Text cycles, e.g. "Stars!" → "Business!" |
| Hero | Image-mask entrance | WORKING | `clip-path` changes between load and settle — the arch opens |
| Hero | Portrait parallax and scaling | WORKING | GSAP ScrollTrigger changes transform/scale between scroll 0 and 500 |
| Hero | Decorative SVG movement | WORKING | Zodiac wheel `rotate` changes with scroll position |
| Hero | Decorative SVG line draw | WORKING | `stroke-dashoffset` passes through multiple values after load |
| Header | Sticky header transition | WORKING | Gains blur, background and shadow past 12px of scroll |
| Header | Animated active nav indicator | WORKING | Spring-animated underline present on the active item |
| Header | Dropdown transition | WORKING | Opens on hover, fades and lifts into place |
| Header | Animated menu icon | WORKING | Bars read 45°, opacity 0, −45° when open |
| Header | Mobile drawer | WORKING | Opens, expands groups, navigates, closes on Escape |
| Scroll | Scroll-triggered reveals | WORKING | 5 blocks start at opacity 0 below the fold; all reach 1 after scrolling |
| Scroll | Staggered card entrances | WORKING | Descending opacity across cards at a single instant, e.g. `0.06, 0.00, 0.00…` |
| Scroll | Scroll progress indicator | WORKING | Spring-smoothed `scaleX` 0 → 0.598 across the page |
| Cards | Image zoom on hover | WORKING | Computed `scale` changes on hover |
| Cards | Shadow and border transition | WORKING | Shadow deepens, border turns gold |
| Cards | Animated arrow | WORKING | Arrow `opacity`/`translate` change on hover |
| CTAs | Arrow movement | WORKING | Hero button arrow translates 4px on hover |
| Testimonials | Carousel, swipe, pagination | WORKING | Next button scrolls the track; dots track position; no duplicated slides |
| Forms | Animated focus state | WORKING | Ring and border ease in on focus |
| Forms | Loading and result states | WORKING | Spinner on submit, then an honest error (no backend configured) |
| Checkout | Step progress and panel transition | WORKING | Step bars fill `[266,0,0]` → `[266,266,0]`; panel slides to billing |
| Checkout | Animated price total | WORKING | Total counts up when the selection changes |
| Footer | Section entrance | WORKING | Footer fades and lifts in on scroll |
| Footer | Link hover | WORKING | Gold rule grows 0px → 12px |
| Footer | Social link transition | WORKING | Arrow fades and slides in |
| Footer | Mobile accordion | WORKING | Starts closed on phones, expands, 44px+ targets |
| Accessibility | `prefers-reduced-motion` | WORKING | All 16 animated blocks render at full opacity with no movement |

**20/20 in the motion audit, plus the interaction animations covered by the 26-check functional suite
and the 11-check tab-bar suite.**

## Corrections this audit produced

Five items first reported as not working turned out to be faults in the probes, not the site, and were
re-measured until each was proved either way:

- The scroll progress bar reads its value from `transform`, not the `scale` property.
- The SVG line draw completes in 2.4s, so it needs continuous sampling rather than two snapshots.
- The card stagger had already finished by the time the first sample ran; sampling from the first
  frame shows the descending opacity gradient clearly.
- Reveal probes were catching elements mid-animation and reading that as a failure.
- The checkout probe used the wrong selector for the step bars.

One genuine bug was found and fixed during this work: transition lists naming `transform` never
animated Tailwind v4's `scale`, `rotate` and `translate` properties, so the menu icon and one image
effect were snapping rather than easing.
