# Astro Raj design system

Tokens live in `src/app/globals.css` (`@theme`).

## Color
| Token | Value | Use |
|---|---|---|
| terracotta / -dark | #a65f48 / #874a36 | Primary actions, links, hover |
| gold | #b89555 | Hairlines and frames, not body text |
| brown | #211914 | Text, dark bands |
| ivory / warm / sand | #f7f3eb / #fcfaf5 / #efe5d0 | Page, card, tinted surface |
| muted / line / olive | #6f6256 / #ded1b6 / #68734f | Secondary text, borders, WhatsApp icon |

## Type
Cormorant Garamond for headings, Inter for text. Palette: ivory, espresso, antique gold, muted terracotta and champagne (`sand-deep`).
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
