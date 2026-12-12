"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort, fmtPrice } from "@/lib/format";
import { stripHtml } from "@/lib/richtext";
import SectionHeading from "./SectionHeading";

export default function UpcomingCards({ ipos }: { ipos: Ipo[] }) {
  const t = useTranslations();
  const tb = useTranslations("badges");
  const locale = useLocale();
  const [reminded, setReminded] = useState<number | null>(null);

  return (
    <div>
      <SectionHeading secKey="sec.home.s7"
        eyebrow={t("sections.upcoming.eyebrow")}
        title={t("sections.upcoming.title")}
        right={
          <Link
            href="/calendar"
            className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#111] hover:text-brand transition"
          >
            {t("upcoming.fullCalendar")}
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 12h15M13 6l6 6-6 6" />
            </svg>
          </Link>
        }
      />

      <div className="container-site mt-6">
        {ipos.length === 0 ? (
          <p className="text-sm font-semibold text-muted">{t("common.noData")}</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ipos.map((ipo) => (
              <div key={ipo.id} className="bg-white rounded-xl border border-line p-5 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="pill-peach">
                    {ipo.drhp_filed
                      ? tb("drhpFiled")
                      : ipo.watchlist
                      ? tb("watchlist")
                      : tb("comingSoon")}
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted whitespace-nowrap">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M8 3v4M16 3v4M3 10h18" />
                    </svg>
                    {fmtDateShort(ipo.open_date, locale)} • {tb(ipo.category === "mainboard" ? "mainboard" : "sme")}
                  </span>
                </div>

                <Link href={`/ipo/${ipo.slug}`} className="mt-4">
                  <h3 className="font-extrabold text-[20px] text-[#111] leading-snug hover:text-brand break-words">
                    {ipo.name}
                  </h3>
                </Link>
                <p className="text-[13px] text-muted mt-2 leading-relaxed line-clamp-3 break-words">{stripHtml(ipo.about)}</p>

                <div className="border-t border-dashed border-line-dark mt-4 pt-3 flex items-center justify-between gap-3">
                  <span className="font-extrabold text-[13px] text-[#111] whitespace-nowrap">
                    {ipo.price_min !== null && ipo.price_max !== null
                      ? `${fmtPrice(ipo.price_min)} – ${fmtPrice(ipo.price_max)}`
                      : "—"}
                  </span>
                  <span className="text-[12px] text-muted font-semibold">
                    {ipo.lot_size} {t("upcoming.shares")}
                  </span>
                </div>

                <button
                  onClick={() => setReminded(ipo.id)}
                  className={`mt-4 w-full rounded-full py-2.5 text-[13px] font-extrabold transition cursor-pointer ${
                    reminded === ipo.id
                      ? "bg-mint text-mint-ink"
                      : "bg-panel text-[#111] hover:bg-[#e8eaed]"
                  }`}
                >
                  {reminded === ipo.id ? t("upcoming.reminderSet") : t("upcoming.setReminder")}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
