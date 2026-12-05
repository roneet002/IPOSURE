"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtPct, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";

type Tab = "gainers" | "losers" | "all";

function ArrowPill({ value }: { value: number | null }) {
  const up = (value ?? 0) >= 0;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-extrabold ${up ? "bg-mint text-mint-ink" : "bg-blush text-loss"}`}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {up ? <path d="M4 17l6-6 4 4 6-7M14 8h6v6" /> : <path d="M4 7l6 6 4-4 6 7M14 16h6v-6" />}
      </svg>
      {fmtPct(value)}
    </span>
  );
}

export default function PerformanceSection({
  ipos,
  highlights,
}: {
  ipos: Ipo[];
  highlights: { best: Ipo | null; weakest: Ipo | null; mostStable: Ipo | null };
}) {
  const t = useTranslations();
  const [tab, setTab] = useState<Tab>("all");

  const filtered =
    tab === "gainers"
      ? ipos.filter((i) => (i.perf_gain_from_issue_pct ?? 0) > 0)
      : tab === "losers"
      ? ipos.filter((i) => (i.perf_gain_from_issue_pct ?? 0) < 0)
      : ipos;

  const tabs: Array<[Tab, string]> = [
    ["gainers", t("table.topGainers")],
    ["losers", t("table.topLosers")],
    ["all", t("table.all")],
  ];

  return (
    <div>
      <SectionHeading secKey="sec.home.s4"
        eyebrow={t("sections.performance.eyebrow")}
        title={t("sections.performance.title")}
        subtitle={t("performance.subtitle")}
        right={
          <div className="flex items-center rounded-full bg-white border border-line p-1">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`rounded-full px-4 py-1.5 text-[12px] font-extrabold transition cursor-pointer ${
                  tab === key ? "bg-cta text-[#111]" : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />

      <div className="container-site mt-6">
        <div className="table-shell">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[860px]">
              <thead>
                <tr className="table-head border-b border-line">
                  <th className="px-5 py-3.5">{t("table.ipoName")}</th>
                  <th className="px-5 py-3.5">{t("table.issuePrice")}</th>
                  <th className="px-5 py-3.5">{t("table.listingPrice")}</th>
                  <th className="px-5 py-3.5">{t("table.listingGain")}</th>
                  <th className="px-5 py-3.5">{t("table.currentPrice")}</th>
                  <th className="px-5 py-3.5">{t("table.gainFromIssue")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-muted font-semibold">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
                {filtered.map((ipo, idx) => {
                  const gain = ipo.perf_gain_from_issue_pct;
                  const listingGain = ipo.perf_listing_gain_pct;
                  return (
                    <tr
                      key={ipo.id}
                      className={`${idx % 2 ? "bg-soft/70" : "bg-white"} border-b border-line last:border-0`}
                    >
                      <td className="px-5 py-4">
                        <Link href={`/ipo/${ipo.slug}`} className="font-extrabold text-[#111] hover:text-brand break-words">
                          {ipo.name}
                        </Link>
                      </td>
                      <td className="px-5 py-4 font-bold text-[#111]">{fmtPrice(ipo.perf_issue_price)}</td>
                      <td className="px-5 py-4 font-bold text-[#111]">{fmtPrice(ipo.perf_listing_price)}</td>
                      <td className={`px-5 py-4 font-extrabold ${(listingGain ?? 0) >= 0 ? "text-gain" : "text-loss"}`}>
                        {fmtPct(listingGain)}
                      </td>
                      <td className="px-5 py-4 font-bold text-[#111]">{fmtPrice(ipo.perf_current_price)}</td>
                      <td className="px-5 py-4">
                        <ArrowPill value={gain} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-[11px] text-muted mt-3 font-semibold">{t("performance.note")}</p>

        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-panel rounded-xl px-5 py-4">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted">
              {t("performance.bestFromIssue")}
            </p>
            <p className="font-extrabold text-[15px] text-gain mt-1.5">
              {highlights.best
                ? `${fmtPct(highlights.best.perf_gain_from_issue_pct)} • ${highlights.best.name}`
                : "—"}
            </p>
          </div>
          <div className="bg-panel rounded-xl px-5 py-4">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted">
              {t("performance.weakestFromIssue")}
            </p>
            <p className="font-extrabold text-[15px] text-loss mt-1.5">
              {highlights.weakest
                ? `${fmtPct(highlights.weakest.perf_gain_from_issue_pct)} • ${highlights.weakest.name}`
                : "—"}
            </p>
          </div>
          <div className="bg-panel rounded-xl px-5 py-4">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted">
              {t("performance.mostStableListing")}
            </p>
            <p className="font-extrabold text-[15px] text-[#111] mt-1.5">
              {highlights.mostStable
                ? `${fmtPct(highlights.mostStable.perf_listing_gain_pct)} • ${highlights.mostStable.name}`
                : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
