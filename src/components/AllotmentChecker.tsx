"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import type { Ipo, TimelineStep } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import { Link } from "@/i18n/navigation";
import SectionHeading from "./SectionHeading";

interface Result {
  demo: boolean;
  message: string;
  ipo: { id: number; name: string; slug: string };
  status: "allotted" | "not_allotted";
  shares: number;
  timeline: TimelineStep[];
}

export default function AllotmentChecker({ ipos, initialSlug }: { ipos: Ipo[]; initialSlug?: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const [ipoSlug, setIpoSlug] = useState(
    initialSlug && ipos.some((i) => i.slug === initialSlug) ? initialSlug : (ipos[0]?.slug ?? "")
  );
  const [pan, setPan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [journey, setJourney] = useState<TimelineStep[] | null>(null);

  const selected = ipos.find((i) => i.slug === ipoSlug) ?? null;

  // Load the selected IPO's timeline so the journey card is always filled in.
  useEffect(() => {
    if (!ipoSlug) return;
    let alive = true;
    setJourney(null);
    fetch(`/api/public/timeline?slug=${encodeURIComponent(ipoSlug)}`)
      .then((r) => (r.ok ? r.json() : { timeline: [] }))
      .then((d: { timeline?: TimelineStep[] }) => {
        if (alive) setJourney(d.timeline ?? []);
      })
      .catch(() => {
        if (alive) setJourney([]);
      });
    return () => {
      alive = false;
    };
  }, [ipoSlug]);

  const steps = result?.timeline?.length ? result.timeline : journey;

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/public/allotment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ipoSlug, pan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
      } else {
        setResult(data as Result);
      }
    } catch {
      setError("Network error — try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <SectionHeading secKey="sec.home.s2"
        eyebrow={t("sections.allotment.eyebrow")}
        title={t("sections.allotment.title")}
        subtitle={t("allotment.subtitle")}
        right={
          <span className="pill-peach">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M4 8h10M18 8h2M4 16h2M10 16h10" />
              <circle cx="16" cy="8" r="2" />
              <circle cx="8" cy="16" r="2" />
            </svg>
            {t("allotment.demoBadge")}
          </span>
        }
      />

      <div className="container-site mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr] items-start">
        {/* checker form card */}
        <div className="bg-panel rounded-2xl p-6">
          <h3 className="font-extrabold text-[16px] text-[#111]">{t("allotment.title")}</h3>
          <p className="text-xs text-muted mt-1.5">{t("allotment.privacyNote")}</p>

          <form onSubmit={check} className="mt-5 space-y-4">
            <div>
              <label className="block text-[12px] font-bold text-[#222] mb-1.5" htmlFor="ipo-select">
                {t("allotment.selectIpo")}
              </label>
              <select
                id="ipo-select"
                className="w-full rounded-lg border border-line-dark bg-white px-4 py-3 text-sm text-ink outline-none focus:border-brand cursor-pointer"
                value={ipoSlug}
                onChange={(e) => {
                  setIpoSlug(e.target.value);
                  setResult(null);
                }}
              >
                {ipos.map((i) => (
                  <option key={i.id} value={i.slug}>{i.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#222] mb-1.5" htmlFor="pan-input">
                {t("allotment.pan")}
              </label>
              <input
                id="pan-input"
                className="w-full rounded-lg border border-line-dark bg-white px-4 py-3 text-sm text-ink uppercase outline-none focus:border-brand placeholder:normal-case placeholder:text-[#9aa0a6]"
                placeholder={t("allotment.panPlaceholder")}
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm font-bold text-loss">{error}</p>}
            <button type="submit" disabled={loading} className="btn-cta w-full !py-3">
              {loading ? t("common.loading") : `${t("allotment.checkStatus")} →`}
            </button>
          </form>

          {result && (
            <div
              className={`mt-4 rounded-xl border p-4 ${
                result.status === "allotted"
                  ? "border-gain/30 bg-gain/5"
                  : "border-loss/30 bg-loss/5"
              }`}
            >
              <p className={`font-extrabold text-sm ${result.status === "allotted" ? "text-gain" : "text-loss"}`}>
                {result.status === "allotted"
                  ? t("allotment.resultAllotted", { shares: result.shares })
                  : t("allotment.resultNotAllotted")}
              </p>
              <p className="text-xs text-muted mt-1">{t("allotment.resultDemoNote")}</p>
            </div>
          )}

          <p className="text-[11px] text-muted mt-4">{t("allotment.tip")}</p>
        </div>

        {/* journey + recently closed */}
        <div>
          <p className="font-extrabold text-[15px] text-[#111]">
            {t("allotment.journey")}{" "}
            {selected ? (
              <Link href={`/ipo/${selected.slug}`} className="hover:text-brand">
                {selected.name}
              </Link>
            ) : (
              "—"
            )}
          </p>

          <ol className="mt-4 space-y-3">
            {steps && steps.length > 0
              ? steps.map((step) => {
                  const done = step.step_status === "done";
                  return (
                    <li
                      key={step.id}
                      className="bg-white rounded-xl border border-line px-5 py-4 flex items-center gap-4"
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-extrabold shrink-0 ${
                          done ? "bg-gain text-white" : "bg-[#eef0f2] text-muted"
                        }`}
                      >
                        {step.step_no}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold text-[14px] text-[#111]">{step.step_name}</p>
                        <p className="text-[12px] text-muted mt-0.5">
                          {step.step_desc}
                          {step.done_date ? ` • ${fmtDateShort(step.done_date, locale)}` : ""}
                        </p>
                      </div>
                      <span className={done ? "pill-mint" : "pill-peach"}>
                        {done ? "DONE" : "PENDING"}
                      </span>
                    </li>
                  );
                })
              : [1, 2, 3, 4].map((n) => (
                  <li key={n} className="bg-white rounded-xl border border-line px-5 py-4 flex items-center gap-4">
                    <span className="w-8 h-8 rounded-full bg-[#eef0f2] text-muted flex items-center justify-center text-[13px] font-extrabold shrink-0">
                      {n}
                    </span>
                    <span className="w-32 h-2.5 rounded-full bg-soft animate-pulse" />
                  </li>
                ))}
          </ol>

          <div className="bg-panel rounded-2xl p-5 mt-6">
            <p className="font-extrabold text-[14px] text-[#111]">{t("allotment.recentlyClosed")}</p>
            <div className="mt-3 space-y-2.5">
              {ipos.length === 0 && (
                <p className="text-sm font-semibold text-muted">{t("common.noData")}</p>
              )}
              {ipos.map((ipo) => (
                <div
                  key={ipo.id}
                  className="bg-white rounded-xl px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-[13px] text-[#111] truncate">{ipo.name}</p>
                    <p className="text-[11px] text-muted font-semibold mt-0.5">
                      {t("allotment.allotmentLabel")} {fmtDateShort(ipo.allotment_date, locale)} •{" "}
                      {t("allotment.listingLabel")} {fmtDateShort(ipo.listing_date, locale)}
                    </p>
                  </div>
                  <Link
                    href={`/allotment?ipo=${ipo.slug}`}
                    className="btn-cta !text-[11px] !px-4 !py-2 whitespace-nowrap shrink-0"
                  >
                    {t("allotment.checkStatus")}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
