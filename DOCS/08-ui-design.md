# 08 — UI Design System (project IPOSURE)

## Design language

Reference: "Option 2" homepage design — light gray canvas par white cards, red brand +
yellow CTA, serif display headings (Fraunces) + Archivo body.

Tokens (`src/app/globals.css` `@theme`):

| Token | Value | Use |
| --- | --- | --- |
| `brand` / `brand-dark` | #d32f2f / #b71c1c | primary red, links, buttons |
| `cta` / `cta-dark` | #ffc107 / #f0b400 | yellow CTA buttons |
| `accent` | #ff6d00 | orange square / highlights |
| `navy` | #0f1b2d | dark bands, DB-down banner |
| `canvas` / `panel` | #f7f8f9 / #f1f2f4 | page background / inset panels |
| `soft` / `line` | #f8f9fa / #eef0f2 | card fills / borders |
| `gain` / `loss` | #16a34a / #dc2626 | green/red numbers |
| `peach`/`mint`/`blush` | ... | status chips |

Fonts: `--font-sans` Archivo, `--font-display` Fraunces (`src/lib/fonts.ts`).

## Layout blocks (home)

1. Header (white, sticky): wordmark + nav + language pills + CTA
2. Hero: left title (serif, `max-w-[480px]` wrap) + orange square accent; right search/CTA card
3. Stat strip + section cards (open IPO, upcoming, recently listed, GMP, subscription,
   allotment, calendar, performance, news, podcast, basics/faq)
4. Footer: dark, columns + disclaimer
5. **ScrollTopButton**: fixed bottom-right red circle, scroll > 400px par show, click → top

## Utilities

`globals.css` me `.btn-primary`, `.btn-cta`, `.card`, `.chip-*`, table styles etc.
Naya block banate waqt inhi utilities ko reuse karo, raw colors hardcode mat karo.

## Parity notes

- Hero title wrap reference jaisa: "Har IPO, ek / saaf-saaf page." — `max-w-[480px]` zaroori
- Reference screenshots spec hain: koi element hatane se pehle mock se match karo
