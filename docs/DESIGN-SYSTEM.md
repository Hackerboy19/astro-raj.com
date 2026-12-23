# Astro Raj design system

Tokens live in `src/app/globals.css` (`@theme`).

## Color
| Token | Value | Use |
|---|---|---|
| terracotta / -dark | #a95732 / #8c4527 | Primary actions, links, hover |
| gold | #b57b35 | Hairlines and frames, not body text |
| brown | #38291f | Text, dark bands |
| ivory / warm / sand | #faf7f0 / #fffdf9 / #f3ebdd | Page, card, tinted surface |
| muted / line / olive | #78685a / #e6dccb / #68734f | Secondary text, borders, WhatsApp icon |

## Type
Cormorant Garamond for headings, Inter for text.
`label` .8, `small` .9, `body` 1, `lead` 1.075, `title-sm` 1.5, `title` 2.1, `headline` 2.6, `headline-lg` 3.4, `display` 4.5 (rem)

## Components
| Component | Rule |
|---|---|
| `btn-primary` | One main action per section |
| `btn-ghost` | Secondary action |
| `card` | Linked item with `rounded-panel`; the whole card is the link |
| `PageHero` | Index and utility pages |
| `DetailHero` | `split`/`band` with image, `free`/`notice` text only |
| `HomeSections` | `Packages`, `WhyChoose`, `ReportsAndGuides`, `Faq` on the home page. Prices come from `PAY_ITEMS`; copy states only published facts |
| `EnquiryForm` | The only enquiry form; fields styled by `control()` |

## Accessibility
Keep the visible focus ring, 48px buttons, one `h1` per page and reduced-motion support.
