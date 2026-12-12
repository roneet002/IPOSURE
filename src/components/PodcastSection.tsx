"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import type { Podcast } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import RichContent from "@/components/RichContent";
import SectionHeading from "./SectionHeading";

function PlayCircle({ size, onClick, label }: { size: number; onClick?: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="rounded-full bg-brand hover:bg-brand-dark text-white flex items-center justify-center shrink-0 transition cursor-pointer"
      style={{ width: size, height: size }}
      aria-label={label}
    >
      <svg width={size * 0.36} height={size * 0.36} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
        <path d="M8 5.5v13l11-6.5z" />
      </svg>
    </button>
  );
}

export default function PodcastSection({
  featured,
  episodes,
}: {
  featured: Podcast | null;
  episodes: Podcast[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [playing, setPlaying] = useState(false);

  if (!featured) {
    return (
      <div className="container-site">
        <p className="text-sm font-semibold text-muted">{t("common.noData")}</p>
      </div>
    );
  }

  return (
    <div>
      <SectionHeading secKey="sec.home.s6"
        eyebrow={t("sections.podcast.eyebrow")}
        title={t("sections.podcast.title")}
        subtitle={t("podcast.subtitle")}
        right={
          <div className="flex flex-wrap items-center gap-2.5">
            {featured.spotify_url && (
              <a href={featured.spotify_url} target="_blank" rel="noopener noreferrer" className="btn-cta !text-[12px] !px-5 !py-2.5">
                {t("podcast.subscribeSpotify")}
              </a>
            )}
            {featured.youtube_url && (
              <a
                href={featured.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full bg-white border border-line px-5 py-2.5 text-[12px] font-extrabold text-[#111] hover:border-brand hover:text-brand transition"
              >
                {t("podcast.subscribeYoutube")}
              </a>
            )}
          </div>
        }
      />

      <div className="container-site mt-6 grid lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        {/* featured episode */}
        <div className="bg-panel rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="pill-peach">{t("podcast.featured", { no: featured.episode_no })}</span>
            <span className="flex items-center gap-1.5 text-[12px] font-bold text-muted">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 14a8 8 0 0 1 16 0" />
                <rect x="3" y="14" width="4" height="6" rx="1.5" />
                <rect x="17" y="14" width="4" height="6" rx="1.5" />
              </svg>
              {featured.duration_min} {t("podcast.min")}
            </span>
          </div>

          <div className="flex items-center gap-5 mt-6">
            <PlayCircle size={64} onClick={() => setPlaying(!playing)} label={t("podcast.play")} />
            <div className="min-w-0">
              <h3 className="font-extrabold text-[22px] text-[#111] leading-snug">{featured.title}</h3>
              <p className="text-[12px] text-muted font-semibold mt-2">
                {featured.host ? `Host: ${featured.host} • ` : ""}
                {fmtDateShort(featured.published_on, locale)}
                {featured.category ? ` • ${featured.category}` : ""}
              </p>
            </div>
          </div>

          <RichContent html={featured.description} className="text-[13px] text-muted mt-5 leading-relaxed" fallback={null} />

          <div className="flex items-center gap-3 mt-5">
            <span className="flex-1 h-1.5 bg-[#d9dadc] rounded-full overflow-hidden">
              <span className={`block h-full bg-[#8a8f94] rounded-full transition-all duration-1000 ${playing ? "w-1/3" : "w-2"}`} />
            </span>
            <span className="text-[11px] font-extrabold text-[#111] whitespace-nowrap">
              00:00 / {featured.duration_min}:00
            </span>
          </div>
          <p className="text-[11px] text-muted mt-3">{t("podcast.visualNote")}</p>
        </div>

        {/* more episodes */}
        <div>
          <p className="font-extrabold text-[14px] text-[#111]">{t("podcast.moreEpisodes")}</p>
          <div className="space-y-3 mt-3">
            {episodes.length === 0 && (
              <p className="text-sm font-semibold text-muted">{t("common.noData")}</p>
            )}
            {episodes.map((ep) => (
              <div key={ep.id} className="bg-panel rounded-xl px-4 py-3 flex items-center gap-3.5">
                <PlayCircle size={40} onClick={() => setPlaying(!playing)} label={`${t("podcast.play")} — ${ep.title}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-extrabold text-[#111] truncate">{ep.title}</p>
                  <p className="text-[11px] text-muted font-semibold mt-0.5">
                    {ep.category} • {ep.duration_min} {t("podcast.min")} • {fmtDateShort(ep.published_on, locale)}
                  </p>
                </div>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="text-[#9aa0a6] shrink-0" aria-hidden>
                  <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" />
                  <path d="M6 11a6 6 0 0 0 12 0M12 17v4" />
                </svg>
              </div>
            ))}
          </div>

          <div className="bg-[#fdf3e3] rounded-xl px-4 py-3.5 flex items-start gap-3 mt-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent shrink-0 mt-0.5" aria-hidden>
              <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </svg>
            <p className="text-[12px] text-muted leading-relaxed">{t("podcast.bellNote")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
