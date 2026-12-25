# 07 — Changelog (project __PROJ__)

Dates IST (Asia/Kolkata) me. "Verified" = khud check kiya (browser/screenshot/curl/build),
"Untested" = code likha hai par abhi run nahi kiya.

## 2026-12-04 — Initial full-stack build

- Next.js 16 + React 19 + TS + Tailwind v4 scaffold; MariaDB portable (3307) schema + seed
- Auth (superadmin/admin/editor), page-wise admin panel, REST JSON APIs (public + admin)
- Public pages: home, open/upcoming/recently-listed, ipo detail, gmp, gmp-guide, allotment,
  calendar, performance, news(+detail), podcast, basics(+detail), faq, glossary, about,
  contact, privacy, terms
- i18n EN/HI; SEO metadata + sitemap + robots + JSON-LD
- Build + smoke tests pass (Verified)

## 2026-12-04 — Home UI reference-design parity (IPOSURE)

- Hero trailing-dot strip, `max-w-[480px]` title wrap fix, footer parity
- `npm run build` clean; routes `/en`, `/hi`, `/admin/login`, APIs smoke OK (Verified)

## 2026-12-04/05 — IPOSURE1 clone + red-yellow-white UI

- Poora project `D:\WORK\IPOSURE1` par clone (alag port 3001, alag DB `iposure1`, alag `.env`)
- `db/schema.sql` me `USE iposure1` fix (seed pehle fail ho raha tha) (Verified)
- Naya design system: maroon TopBar, white header, cream hero + search card, numbered
  sections 1–11, black centered footer — details [08-ui-design.md](./08-ui-design.md)
- `src/messages/{en,hi}.json` me `one` namespace (94 keys) add
- UI parity screenshot bands se verify ki: topbar/header/hero/sections/footer (Verified)

## 2026-12-05 — IPOSURE1 polish fixes

- `globals.css`: `.bar-track`/`.bar-fill` me `block` add (progress bars blob ban rahe the) (Verified)
- `IpoCalendar`: month label `toLocaleDateString(..., {month:"short"})` → cells "1 Dec";
  heading se duplicate year hataya (Verified)
- `PodcastSection`: title se "IPO SURE" prefix + double "Ep N" hataya → "Ep 12 — Is Hafte Ke IPO Samjho" (Verified)
- `Footer`: pehla link literal "About" (Verified)
- `page.tsx`: home sections me sirf `category='mainboard'` rows (mock: "No SME") (Verified)
- `queries.ts`: `getLearnArticles` me `content` column select (basics excerpt missing tha) (Verified)
- `BasicsFaq`: markdown-safe `excerpt()` helper (Verified)
- DB `settings`: `hero_title.*` = "Har Mainboard IPO." / "हर Mainboard IPO," (hi me line-2
  duplication fix), `hero_subtitle.*` = mock positioning line, `hero_eyebrow.*` updated (Verified on page)

## 2026-12-05 — Scroll-to-top button (dono projects)

- `src/components/ScrollTopButton.tsx` (client): scrollY > 400 par dikhta hai, click par
  `window.scrollTo({top:0, behavior:"smooth"})`, top par pahunch ke hide
- Render: `[locale]/layout.tsx` me Footer ke baad — IPOSURE **aur** IPOSURE1 dono me
- Browser se verify: scroll par opacity 1, click par scrollY 0, phir opacity 0 (Verified dono ports)

## 2026-12-05 — Documentation

- `DOCS/` folder dono projects me (yehi files)

## 2026-12-05 — Section-wise admin + overflow + SEO mirror (IPOSURE)

- Configurability mirror: layout me SettingsProvider; SectionHeading "use client" + secKey;
  home components s1-s9 + inline FAQ s10; PageHero async secKey/locale; 17 inner pages par
  secKey+locale; admin Settings "Page Sections" editor + API SECTION_KEY_RE
- Overflow robustness: hero h1 break-words, card titles/excerpts line-clamp-3, table name
  cells break-words
- SEO: static OG + twitter image (navy/white/orange 1200x630); og:image meta port 3000 par
  verified (PNG 200)
- tsc --noEmit clean; /en, /en/gmp, /en/about, /en/calendar, /admin/login smoke 200 (Verified)

## 2026-12-25 — MoneyNaama rebrand + GMP removal + fictional dummy data (IPOSURE only)

- Rebrand: "IPO SURE" → "MoneyNaama" — en.json/hi.json (brand, footer, copyright, page
  titles, SEO), settings seed (site_name/tagline/hero/seo/contact_email), admin emails
  @iposure.com → @moneynaama.com, cookie `iposure_token` → `moneynaama_token` (re-login zaroori).
  Lowercase `iposure` (DB name / folder / repo) jaan-boojh kar unchanged.
- GMP removal: `gmp` DB table DROP + schema.sql se block hataya; IPO_SELECT se gmp join +
  mapIpo gmp fields; /api/public/gmp + /api/admin/gmp route; /en/gmp + /en/gmp-guide pages;
  hero "TOP GMP TODAY" → "TOP OPEN IPO"; stat "Highest GMP" → "Largest Issue"; GMP section
  delete; learn.type ENUM('basics','gmp-guide') → ENUM('basics'); messages se saare gmp keys.
  Subscription editing ke liye dedicated /admin/subscriptions page.
- Fictional dummy data: seed.mjs me 16 fictional IPOs (koi real company nahi), registrars
  fictional (Meridian/EquityLine/Corpus Registry), news/podcasts/faqs/glossary/learn GMP-free
  fictional; seed dates ab run-day-relative offsets (`dstr(off)`) → open/upcoming/listed
  sections hamesha aaj ke hisaab se sahi render hote hain.
- Verified: `node --check` seed+setup OK; `tsc --noEmit` clean; DB 13 tables (gmp absent),
  site_name=MoneyNaama, 6 open IPOs (2026-12-25 par). Smoke tests niche.

## Known deviations / notes

- IPOSURE1 home GMP section me explainer box right column me hai (mock ke mutabiq), row order
  mock se match karti hai
- Dev me dono projects ka `JWT_SECRET` same hai → localhost cookie shared; production me alag karein
- Allotment check deterministic demo hash hai (real registrar integration nahi)
- MongoDB service aur port 3306 MariaDB service ko kabhi touch nahi kiya
