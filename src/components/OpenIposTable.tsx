"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";

export default function OpenIposTable({ ipos }: { ipos: Ipo[] }) {
  const t = useTranslations();
  const tb = useTranslations("badges");
  const locale = useLocale();
  const [q, setQ] = useState("");

  const filtered = q
    ? ipos.filter(
        (i) =>
          i.name.toLowerCase().includes(q.toLowerCase()) ||
          (i.industry ?? "").toLowerCase().includes(q.toLowerCase())
      )
    : ipos;

  return (
    <div>
      <SectionHeading secKey="sec.home.s1"
        eyebrow={t("sections.openIpos.eyebrow")}
        title={t("sections.openIpos.title")}
        eyebrowColor="red"
        right={
          <label className="search-pill">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.2-3.2" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("table.searchOpen")}
              aria-label={t("table.searchOpen")}
            />
          </label>
        }
      />

      <div className="container-site mt-6">
        <div className="table-shell">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[880px]">
              <thead>
                <tr className="table-head border-b border-line">
                  <th className="px-5 py-3.5">{t("table.company")}</th>
                  <th className="px-5 py-3.5">{t("table.price")}</th>
                  <th className="px-5 py-3.5">{t("table.lot")}</th>
                  <th className="px-5 py-3.5">{t("table.dates")}</th>
                  <th className="px-5 py-3.5">{t("table.gmp")}</th>
                  <th className="px-5 py-3.5">{t("table.subscription")}</th>
                  <th className="px-5 py-3.5">{t("table.action")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-muted font-semibold">
                      {t("common.noData")}
                    </td>
                  </tr>
                )}
                {filtered.map((ipo, idx) => (
                  <tr
                    key={ipo.id}
                    className={`${idx % 2 ? "bg-soft/70" : "bg-white"} border-b border-line last:border-0`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-md bg-[#eef0f2] text-[#333] text-[12px] font-extrabold flex items-center justify-center shrink-0" aria-hidden>
                          {ipo.name.trim().charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-extrabold text-[#111] break-words">{ipo.name}</p>
                          <p className="text-[11px] text-muted font-semibold mt-0.5">
                            {tb(ipo.category === "mainboard" ? "mainboard" : "sme")}
                            {ipo.tag ? ` • ${tb(ipo.tag)}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold whitespace-nowrap text-[#111]">
                      {ipo.price_min !== null && ipo.price_max !== null
                        ? `${fmtPrice(ipo.price_min)} – ${fmtPrice(ipo.price_max)}`
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-[#333]">{ipo.lot_size ?? "—"}</td>
                    <td className="px-5 py-3.5 text-[#333] whitespace-nowrap">
                      {fmtDateShort(ipo.open_date, locale)} – {fmtDateShort(ipo.close_date, locale)}
                    </td>
                    <td className="px-5 py-3.5 font-extrabold text-gain">
                      {ipo.gmp !== null ? fmtPrice(ipo.gmp) : "—"}
                    </td>
                    <td className="px-5 py-3.5 font-extrabold text-[#111]">
                      {ipo.sub_total !== null ? `${ipo.sub_total.toFixed(2)}×` : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/ipo/${ipo.slug}`}
                        className="btn-cta !px-4 !py-2 !text-[12px] whitespace-nowrap"
                      >
                        {t("table.viewDetails")}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-[11px] text-muted mt-3 font-semibold">{t("common.dummyNote")}</p>
      </div>
    </div>
  );
}
