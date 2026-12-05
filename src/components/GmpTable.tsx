"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtPct, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";

function TrendChip({ trend }: { trend: Ipo["trend"] }) {
  const t = useTranslations();
  if (trend === "up") {
    return (
      <span className="pill-mint">
        <span aria-hidden>▲</span> {t("table.rising")}
      </span>
    );
  }
  if (trend === "down") {
    return (
      <span className="pill-blush">
        <span aria-hidden>▼</span> {t("table.falling")}
      </span>
    );
  }
  return (
    <span className="pill-gray">
      <span aria-hidden>—</span> {t("table.stable")}
    </span>
  );
}

export default function GmpTable({ ipos, updatedLabel }: { ipos: Ipo[]; updatedLabel?: string }) {
  const t = useTranslations();
  const [q, setQ] = useState("");

  const filtered = q
    ? ipos.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
    : ipos;

  return (
    <div>
      <SectionHeading secKey="sec.home.s9"
        eyebrow={t("sections.gmp.eyebrow")}
        title={t("sections.gmp.title")}
        subtitle={updatedLabel}
        right={
          <label className="search-pill">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.2-3.2" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("table.searchGmp")}
              aria-label={t("table.searchGmp")}
            />
          </label>
        }
      />

      <div className="container-site mt-6 grid lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <div className="table-shell">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[560px]">
              <thead>
                <tr className="table-head border-b border-line">
                  <th className="px-5 py-3.5">IPO</th>
                  <th className="px-5 py-3.5">{t("table.gmp")}</th>
                  <th className="px-5 py-3.5">{t("table.estListingGain")}</th>
                  <th className="px-5 py-3.5">{t("table.trend")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-muted font-semibold">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
                {filtered.map((ipo, idx) => (
                  <tr
                    key={ipo.id}
                    className={`${idx % 2 ? "bg-soft/70" : "bg-white"} border-b border-line last:border-0`}
                  >
                    <td className="px-5 py-4">
                      <Link href={`/ipo/${ipo.slug}`} className="font-extrabold text-[#111] hover:text-brand break-words">
                        {ipo.name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 font-extrabold text-[#111]">{fmtPrice(ipo.gmp)}</td>
                    <td className={`px-5 py-4 font-extrabold ${(ipo.est_listing_gain_pct ?? 0) >= 0 ? "text-gain" : "text-loss"}`}>
                      {fmtPct(ipo.est_listing_gain_pct)}
                    </td>
                    <td className="px-5 py-4">
                      <TrendChip trend={ipo.trend} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-line p-5">
          <div className="flex items-center gap-2.5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gain shrink-0" aria-hidden>
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            <p className="font-extrabold text-[15px] text-[#111]">{t("gmp.howToRead")}</p>
          </div>
          <ul className="mt-4 space-y-3">
            <li className="flex gap-2.5">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-gain shrink-0 mt-0.5" aria-hidden>
                <path d="M4 12l5 5L20 7" />
              </svg>
              <p className="text-[13px] text-muted leading-relaxed">{t("gmp.tip1")}</p>
            </li>
            <li className="flex gap-2.5">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-gain shrink-0 mt-0.5" aria-hidden>
                <path d="M4 12l5 5L20 7" />
              </svg>
              <p className="text-[13px] text-muted leading-relaxed">{t("gmp.tip2")}</p>
            </li>
            <li className="flex gap-2.5">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-gain shrink-0 mt-0.5" aria-hidden>
                <path d="M4 12l5 5L20 7" />
              </svg>
              <p className="text-[13px] text-muted leading-relaxed">{t("gmp.tip3")}</p>
            </li>
          </ul>
          <div className="bg-panel rounded-lg px-4 py-3 flex items-center gap-2.5 mt-5">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted shrink-0" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 3" />
            </svg>
            <p className="text-[12px] font-bold text-muted">{t("gmp.nextUpdate")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
