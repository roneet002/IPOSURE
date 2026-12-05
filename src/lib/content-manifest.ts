/**
 * Page-wise / section-wise configurable content ka manifest (IPOSURE).
 * Admin → Settings → "Page Sections" me isi manifest se EN+HI fields render hoti hain,
 * aur public pages `sec.*` settings keys ko override ki tarah padhte hain
 * (fallback = messages JSON).
 */
export interface SectionField {
  key: string;
  label: string;
}

export interface SectionGroup {
  page: string;
  section: string;
  fields: SectionField[];
}

const home = (n: number, name: string): SectionGroup => ({
  page: "Home",
  section: `${n}. ${name}`,
  fields: [
    { key: `sec.home.s${n}.eyebrow`, label: "Eyebrow" },
    { key: `sec.home.s${n}.title`, label: "Title" },
    { key: `sec.home.s${n}.sub`, label: "Subtitle" },
  ],
});

const page = (id: string, name: string): SectionGroup => ({
  page: name,
  section: "Page hero",
  fields: [
    { key: `sec.page.${id}.eyebrow`, label: "Eyebrow" },
    { key: `sec.page.${id}.title`, label: "Title" },
    { key: `sec.page.${id}.sub`, label: "Subtitle" },
  ],
});

export const CONTENT_MANIFEST: SectionGroup[] = [
  home(1, "Open IPOs"),
  home(2, "Allotment Status"),
  home(3, "IPO Calendar"),
  home(4, "Listed Performance"),
  home(5, "News"),
  home(6, "Podcast"),
  home(7, "Upcoming IPOs"),
  home(8, "Recently Listed"),
  home(9, "GMP Today"),
  home(10, "FAQ"),
  page("openIpos", "Open IPOs page"),
  page("upcomingIpos", "Upcoming IPOs page"),
  page("gmp", "GMP page"),
  page("allotment", "Allotment page"),
  page("calendar", "Calendar page"),
  page("performance", "Performance page"),
  page("recentlyListed", "Recently Listed page"),
  page("gmpGuide", "GMP Guide page"),
  page("news", "News page"),
  page("podcast", "Podcast page"),
  page("basics", "Basics page"),
  page("faq", "FAQ page"),
  page("glossary", "Glossary page"),
  page("about", "About page"),
  page("contact", "Contact page"),
  page("privacy", "Privacy page"),
  page("terms", "Terms page"),
];

/** API allowlist ke liye: valid `sec.*` override key pattern. */
export const SECTION_KEY_RE = /^sec\.(home\.s\d+|page\.[a-zA-Z]+)\.(title|sub|eyebrow)\.(en|hi)$/;
