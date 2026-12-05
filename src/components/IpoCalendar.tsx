"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CalendarEvent } from "@/lib/types";
import { monthName } from "@/lib/format";
import SectionHeading from "./SectionHeading";

type Days = Record<string, CalendarEvent[]>;

const EVENT_COLORS: Record<CalendarEvent["event_type"], string> = {
  open: "bg-[#ff8a00]",
  close: "bg-[#d64545]",
  allotment: "bg-[#2f6fed]",
  listing: "bg-[#1e8e3e]",
};

export default function IpoCalendar({
  initialYear,
  initialMonth,
  initialDays,
}: {
  initialYear: number;
  initialMonth: number;
  initialDays: Days;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [days, setDays] = useState<Days>(initialDays);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Preselect today (if it has events) or the first day with events —
  // so the "Selected day" card is filled in like the reference design.
  useEffect(() => {
    const today = new Date();
    if (today.getFullYear() === initialYear && today.getMonth() + 1 === initialMonth) {
      const iso = `${initialYear}-${String(initialMonth).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      if (initialDays[iso]?.length) {
        setSelected(today.getDate());
        return;
      }
    }
    const firstWithEvents = Object.keys(initialDays).sort()[0];
    if (firstWithEvents) setSelected(Number(firstWithEvents.slice(8, 10)));
  }, [initialDays, initialYear, initialMonth]);

  useEffect(() => {
    if (year === initialYear && month === initialMonth) {
      setDays(initialDays);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/public/calendar?year=${year}&month=${month}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setDays(data.days ?? {});
          setSelected(null);
        }
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [year, month, initialYear, initialMonth, initialDays]);

  const firstDay = new Date(year, month - 1, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month, 0).getDate();
  const monthLabel = monthName(year, month, locale);
  const monthShort = monthLabel.split(" ")[0];
  const weekDays = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, i + 1).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", { weekday: "short" })
  );

  const isoFor = (day: number) =>
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const selectedEvents = selected !== null ? days[isoFor(selected)] ?? [] : [];
  const summary = selectedEvents
    .map((ev) => `${t(`calendar.${ev.event_type}`)}: ${ev.ipo_name}`)
    .join(", ");
  const selectedLabel = selected !== null ? `${selected} ${monthShort}` : "";

  function navMonth(delta: number) {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  }

  const legend: Array<[CalendarEvent["event_type"], string]> = [
    ["open", t("calendar.open")],
    ["close", t("calendar.close")],
    ["allotment", t("calendar.allotment")],
    ["listing", t("calendar.listing")],
  ];

  return (
    <div>
      <SectionHeading secKey="sec.home.s3"
        eyebrow={t("sections.calendar.eyebrow")}
        title={t("sections.calendar.title")}
        subtitle={`${monthLabel} — ${t("calendar.subtitle")}`}
        right={
          <div className="flex items-center gap-1 rounded-full bg-white border border-line pl-3 pr-1.5 py-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[#333]" aria-hidden>
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 10h18" />
            </svg>
            <button
              onClick={() => navMonth(-1)}
              className="px-1.5 text-[13px] font-extrabold text-muted hover:text-brand cursor-pointer"
              aria-label={t("calendar.prevMonth")}
            >
              ‹
            </button>
            <span className="text-[12px] font-extrabold text-[#111] px-1 whitespace-nowrap">
              {monthLabel}
            </span>
            <button
              onClick={() => navMonth(1)}
              className="px-1.5 text-[13px] font-extrabold text-muted hover:text-brand cursor-pointer"
              aria-label={t("calendar.nextMonth")}
            >
              ›
            </button>
          </div>
        }
      />

      <div className="container-site mt-6 grid lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        {/* month grid */}
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-extrabold text-[18px] text-[#111]">
              {monthShort} <span className="text-accent">{year}</span>
            </p>
            <p className="text-[11px] font-bold text-muted">{t("calendar.weekNote")}</p>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-bold text-muted mt-4 mb-2">
            {weekDays.map((d, i) => (
              <span key={i} className="py-1">{d}</span>
            ))}
          </div>
          <div className={`grid grid-cols-7 gap-2 ${loading ? "opacity-50 pointer-events-none" : ""}`}>
            {Array.from({ length: startOffset }).map((_, i) => (
              <span key={`e${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const evs = days[isoFor(day)] ?? [];
              const isSel = selected === day;
              return (
                <button
                  key={day}
                  onClick={() => setSelected(day)}
                  className={`relative aspect-square rounded-xl flex flex-col items-start justify-between p-2.5 transition cursor-pointer ${
                    isSel
                      ? "bg-navy text-white ring-2 ring-accent"
                      : "bg-panel text-[#111] hover:bg-[#e8eaed]"
                  }`}
                  aria-pressed={isSel}
                >
                  <span className="text-[13px] font-extrabold leading-none">{day}</span>
                  {evs.length > 0 && (
                    <span className="flex gap-1">
                      {evs.slice(0, 3).map((ev, i2) => (
                        <span
                          key={i2}
                          className={`w-2 h-2 rounded-full ${EVENT_COLORS[ev.event_type]}`}
                          aria-hidden
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-5 mt-4 pt-4 border-t border-line text-[12px] font-bold text-muted">
            {legend.map(([type, label]) => (
              <span key={type} className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${EVENT_COLORS[type]}`} aria-hidden />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* selected day */}
        <div className="bg-white rounded-2xl border border-line p-6">
          <p className="eyebrow text-brand">{t("calendar.selectedDay")}</p>
          {selected !== null ? (
            <p className="font-extrabold text-[30px] mt-1.5 text-[#111] leading-none">
              {selected} {monthShort} <span className="text-[15px] font-bold text-muted">{year}</span>
            </p>
          ) : (
            <p className="text-sm text-muted mt-2 font-semibold">{t("calendar.subtitle")}</p>
          )}

          <div className="mt-5 space-y-2.5">
            {selectedEvents.length === 0 && selected !== null && (
              <p className="text-sm font-semibold text-muted">{t("calendar.noEvents")}</p>
            )}
            {selectedEvents.map((ev) => (
              <div key={ev.id} className="flex items-center gap-2.5 rounded-lg bg-panel px-4 py-3">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${EVENT_COLORS[ev.event_type]}`} aria-hidden />
                <p className="text-[13px] text-muted min-w-0">
                  {t(`calendar.${ev.event_type}`)}:{" "}
                  <Link href={`/ipo/${ev.ipo_slug}`} className="font-extrabold text-[#111] hover:text-brand truncate">
                    {ev.ipo_name}
                  </Link>
                </p>
              </div>
            ))}
          </div>

          {selected !== null && selectedEvents.length > 0 && (
            <>
              <p className="text-[13px] text-muted mt-4">
                {selectedLabel} — {summary}.
              </p>
              <Link href="/calendar" className="btn-cta w-full !py-3 mt-4">
                {t("calendar.goFeatured", { date: selectedLabel })}
              </Link>
              <p className="text-[11px] text-muted mt-3">
                {t("calendar.examplePrefix")} {selectedLabel} - {summary}.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
