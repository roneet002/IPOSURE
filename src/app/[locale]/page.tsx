import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  getHomeStats, getOpenIpos, getUpcomingIpos, getRecentlyClosed,
  getRecentlyListed, getPerformances, getPerformanceHighlights,
  getNews, getPodcasts, getFaqs, getSettings, pickLocale, getCalendarMonth,
} from "@/lib/queries";
import { safe } from "@/lib/safe";
import { fmtPct, fmtPrice } from "@/lib/format";
import OpenIposTable from "@/components/OpenIposTable";
import AllotmentChecker from "@/components/AllotmentChecker";
import IpoCalendar from "@/components/IpoCalendar";
import PerformanceSection from "@/components/PerformanceSection";
import NewsCards from "@/components/NewsCards";
import PodcastSection from "@/components/PodcastSection";
import UpcomingCards from "@/components/UpcomingCards";
import RecentlyListedTable from "@/components/RecentlyListedTable";
import FaqList from "@/components/FaqList";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const [settingsR, statsR, openIposR, upcomingR, recentlyClosedR, recentlyListedR,
    performancesR, highlightsR, newsR, podcastsR, faqsR, calendarR] = await Promise.all([
    safe(getSettings, {} as Record<string, string>),
    safe(getHomeStats, { openCount: 0, topSubscription: { value: null, ipo: null }, bestListingGain: { value: null, ipo: null }, largestIssue: { value: null, ipo: null } }),
    safe(getOpenIpos, []),
    safe(getUpcomingIpos, []),
    safe(getRecentlyClosed, []),
    safe(getRecentlyListed, []),
    safe(getPerformances, []),
    safe(getPerformanceHighlights, { best: null, weakest: null, mostStable: null }),
    safe(getNews, []),
    safe(getPodcasts, { featured: null, episodes: [] }),
    safe(getFaqs, []),
    safe(() => getCalendarMonth(year, month), { events: [], days: {} }),
  ]);

  const settings = settingsR.data;
  const stats = statsR.data;
  const openIpos = openIposR.data;
  const upcoming = upcomingR.data;
  const recentlyClosed = recentlyClosedR.data;
  const recentlyListed = recentlyListedR.data.slice(0, 5);
  const performances = performancesR.data;
  const highlights = highlightsR.data;
  const news = newsR.data.slice(0, 4);
  const podcasts = podcastsR.data;
  const faqs = faqsR.data;
  const calendar = calendarR.data;

  const heroTitleRaw = pickLocale(settings, "hero_title", locale) || "Har IPO, ek saaf-saaf page.";
  // Design me title ke end me sirf orange square he, black full-stop nahi — trailing dot strip karte hein.
  const heroTitle = heroTitleRaw.replace(/\.\s*$/, "");
  const heroSubtitle =
    pickLocale(settings, "hero_subtitle", locale) ||
    "MoneyNaama par open IPOs, upcoming issues aur listing gains — calm layout me, taaki aap bina noise ke decide kar sakein.";
  const heroEyebrow = pickLocale(settings, "hero_eyebrow", locale) || "IPO • LISTING — SIMPLIFIED";
  const activeThisWeek = openIpos.length + upcoming.length;
  const subRanked = [...openIpos]
    .filter((i) => i.sub_total !== null)
    .sort((a, b) => (b.sub_total ?? 0) - (a.sub_total ?? 0));
  const topOpen = subRanked[0] ?? openIpos[0] ?? null;
  const topOpenRows = subRanked.slice(1, 4);
  const topSub = stats.topSubscription.value !== null ? `${stats.topSubscription.value.toFixed(2)}×` : "—";
  const bestGain = stats.bestListingGain.value !== null ? fmtPct(stats.bestListingGain.value) : "—";

  return (
    <main>
      {/* ============ HERO ============ */}
      <section className="pt-14 pb-12">
        <div className="container-site grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-start">
          <div>
            <p className="text-[12px] font-extrabold tracking-[0.18em] text-brand">{heroEyebrow}</p>
            <h1 className="font-extrabold tracking-tight leading-[1.04] mt-4 max-w-[480px] text-[clamp(2.4rem,4.6vw,3.9rem)] text-[#111] break-words">
              {heroTitle}
              <span className="inline-block w-[0.2em] h-[0.2em] bg-accent ml-3 align-baseline" aria-hidden />
            </h1>
            <span className="block w-12 h-[3px] bg-accent mt-5" aria-hidden />
            <p className="text-[15px] text-muted mt-5 max-w-lg leading-relaxed">{heroSubtitle}</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link href="/open-ipos" className="btn-brand !px-6 !py-3 !text-[14px]">
                {pickLocale(settings, "hero_cta_primary", locale) || t("hero.ctaPrimary")} →
              </Link>
              <Link href="/performance" className="btn-ghost !px-6 !py-3 !text-[14px] !bg-white">
                {pickLocale(settings, "hero_cta_secondary", locale) || t("hero.ctaSecondary")}
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5 mt-8">
              <span className="pill-peach !px-4 !py-2 !text-[12px]">
                {t("hero.pillOpen", { n: stats.openCount })}
              </span>
              <span className="pill-gray !px-4 !py-2 !text-[12px]">
                {t("hero.pillSub", { v: topSub })}
              </span>
              <span className="pill-mint !px-4 !py-2 !text-[12px]">
                {t("hero.pillGain", { v: bestGain })}
              </span>
            </div>
          </div>

          {/* TOP OPEN IPO card */}
          {topOpen && (
            <div className="bg-panel rounded-2xl border border-line p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-extrabold tracking-[0.14em] text-brand">{t("hero.topOpen")}</p>
                <span className="pill-peach">
                  {t("hero.subscription")} {topOpen.sub_total !== null ? `${topOpen.sub_total.toFixed(2)}×` : "—"}
                </span>
              </div>
              <p className="font-extrabold text-[20px] text-[#111] mt-3">
                <Link href={`/ipo/${topOpen.slug}`} className="hover:text-brand">{topOpen.name}</Link>
              </p>
              <p className="text-[12px] text-muted font-semibold mt-1">
                {topOpen.price_min !== null && topOpen.price_max !== null
                  ? t("hero.priceLot", {
                      min: fmtPrice(topOpen.price_min),
                      max: fmtPrice(topOpen.price_max),
                      lot: topOpen.lot_size ?? "—",
                    })
                  : ""}
              </p>
              <div className="bg-white rounded-xl px-5 py-4 mt-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-muted">{t("hero.issueSize")}</p>
                  <p className="font-extrabold text-[22px] text-[#111] mt-1">
                    {topOpen.issue_size_cr !== null ? `₹${topOpen.issue_size_cr} Cr` : "—"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-extrabold tracking-wider text-muted">{t("hero.subscription")}</p>
                  <p className="font-extrabold text-[22px] text-[#111] mt-1">
                    {topOpen.sub_total !== null ? `${topOpen.sub_total.toFixed(2)}×` : "—"}
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {topOpenRows.map((ipo) => (
                  <Link
                    key={ipo.id}
                    href={`/ipo/${ipo.slug}`}
                    className="flex items-center justify-between gap-3 bg-white rounded-lg px-4 py-3 hover:bg-[#fbfbfc]"
                  >
                    <span className="text-[13px] font-bold text-[#222] truncate">{ipo.name}</span>
                    <span className="text-[13px] font-extrabold text-peach-ink whitespace-nowrap">
                      {ipo.sub_total !== null ? `${ipo.sub_total.toFixed(2)}×` : "—"}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ============ STATS + 01 OPEN IPOs ============ */}
      <section className="border-t border-line pt-10 pb-14">
        <div className="container-site">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t("hero.activeIpos"), value: String(activeThisWeek), sub: t("hero.thisWeek") },
              { label: t("hero.topSubscription"), value: topSub, sub: stats.topSubscription.ipo ?? "" },
              { label: t("hero.bestListingGain"), value: bestGain, sub: stats.bestListingGain.ipo ?? "" },
              { label: t("hero.largestIssue"), value: stats.largestIssue.value !== null ? `₹${Math.round(stats.largestIssue.value)} Cr` : "—", sub: stats.largestIssue.ipo ?? "" },
            ].map((c) => (
              <div key={c.label} className="bg-white rounded-xl border border-line px-5 py-4">
                <p className="font-extrabold text-[26px] text-[#111] leading-none">{c.value}</p>
                <p className="text-[13px] font-bold text-[#222] mt-2">{c.label}</p>
                <p className="text-[12px] text-muted mt-1 truncate">{c.sub}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12">
          <OpenIposTable ipos={openIpos} />
        </div>
      </section>

      {/* ============ 02 — ALLOTMENT ============ */}
      <section className="border-t border-line py-14">
        <AllotmentChecker ipos={recentlyClosed} />
      </section>

      {/* ============ 03 — CALENDAR ============ */}
      <section className="border-t border-line py-14">
        <IpoCalendar initialYear={year} initialMonth={month} initialDays={calendar.days} />
      </section>

      {/* ============ 04 — PERFORMANCE ============ */}
      <section className="border-t border-line py-14">
        <PerformanceSection ipos={performances} highlights={highlights} />
      </section>

      {/* ============ 05 — NEWS ============ */}
      <section className="border-t border-line py-14">
        <NewsCards items={news} />
      </section>

      {/* ============ 06 — PODCAST ============ */}
      <section className="border-t border-line py-14">
        <PodcastSection featured={podcasts.featured} episodes={podcasts.episodes.slice(0, 3)} />
      </section>

      {/* ============ 07 — UPCOMING ============ */}
      <section className="border-t border-line py-14">
        <UpcomingCards ipos={upcoming} />
      </section>

      {/* ============ 08 — RECENTLY LISTED ============ */}
      <section className="border-t border-line py-14">
        <RecentlyListedTable ipos={recentlyListed} />
      </section>

      {/* ============ 10 — FAQ ============ */}
      <section className="border-t border-line py-14">
        <div className="container-site grid lg:grid-cols-[0.85fr_1.15fr] gap-8 items-start">
          <div className="min-w-0">
            <p className="eyebrow text-brand">{pickLocale(settings, "sec.home.s10.eyebrow", locale) || t("sections.faq.eyebrow")}</p>
            <h2 className="section-heading break-words">{pickLocale(settings, "sec.home.s10.title", locale) || t("sections.faq.title")}</h2>
            <p className="text-[13px] text-muted mt-3 max-w-md leading-relaxed break-words">{pickLocale(settings, "sec.home.s10.sub", locale) || t("faq.subtitle")}</p>
            <div className="mt-6 bg-panel rounded-xl p-5">
              <p className="font-extrabold text-[14px] text-[#111]">{t("faq.stillDoubt")}</p>
              <p className="text-[12px] text-muted mt-1.5 leading-relaxed">{t("faq.doubtHint")}</p>
            </div>
          </div>
          <FaqList faqs={faqs} />
        </div>
      </section>
    </main>
  );
}
