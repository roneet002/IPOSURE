"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort, fmtPct, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";

export default function RecentlyListedTable({ ipos }: { ipos: Ipo[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const [q, setQ] = useState("");

  const filtered = q
    ? ipos.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
    : ipos;

  return (
    <div>
      <SectionHeading secKey="sec.home.s8"
        eyebrow={t("sections.recentlyListed.eyebrow")}
        title={t("sections.recentlyListed.title")}
        right={
          <label className="search-pill">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.2-3.2" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("table.searchListed")}
              aria-label={t("table.searchListed")}
            />
          </label>
        }
      />

      <div className="container-site mt-6">
        <div className="table-shell">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[760px]">
              <thead>
                <tr className="table-head border-b border-line">
                  <th className="px-5 py-3.5">{t("table.company")}</th>
                  <th className="px-5 py-3.5">{t("table.issuePrice")}</th>
                  <th className="px-5 py-3.5">{t("table.listingPrice")}</th>
                  <th className="px-5 py-3.5">{t("table.gainLoss")}</th>
                  <th className="px-5 py-3.5">{t("table.listedOn")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-muted font-semibold">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
                {filtered.map((ipo, idx) => {
                  const gain = ipo.perf_listing_gain_pct;
                  const up = (gain ?? 0) >= 0;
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
                      <td className={`px-5 py-4 font-extrabold ${up ? "text-gain" : "text-loss"}`}>
                        <span className="inline-flex items-center gap-1.5">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            {up ? <path d="M4 17l6-6 4 4 6-7M14 8h6v6" /> : <path d="M4 7l6 6 4-4 6 7M14 16h6v-6" />}
                          </svg>
                          {fmtPct(gain)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted font-semibold">
                        {fmtDateShort(ipo.listing_date, locale)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
