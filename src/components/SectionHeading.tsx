"use client";

import { useSectionText, useSettings } from "./SettingsContext";

interface Props {
  eyebrow: string;
  title: string;
  subtitle?: string;
  eyebrowColor?: "red" | "orange";
  /** settings override key base, e.g. "sec.home.s1" — eyebrow/title/sub/content/CTA DB se configurable */
  secKey?: string;
  right?: React.ReactNode;
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  eyebrowColor = "orange",
  secKey,
  right,
}: Props) {
  const s = useSettings();
  const finalEyebrow = useSectionText(secKey ? `${secKey}.eyebrow` : "\u0000none", eyebrow);
  const finalTitle = useSectionText(secKey ? `${secKey}.title` : "\u0000none", title);
  const finalSub = useSectionText(secKey ? `${secKey}.sub` : "\u0000none", subtitle ?? "");
  const finalContent = useSectionText(secKey ? `${secKey}.content` : "\u0000none", "");
  const ctaLabel = useSectionText(secKey ? `${secKey}.cta_label` : "\u0000none", "");
  const rawHref = secKey ? (s[`${secKey}.cta_href`] ?? "").trim() : "";
  const ctaHref = /^https?:\/\//i.test(rawHref) || rawHref.startsWith("/") ? rawHref : "";
  const showCta = Boolean(ctaLabel && ctaHref);
  return (
    <div className="container-site">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="min-w-0">
          <p className={`eyebrow ${eyebrowColor === "red" ? "text-brand" : "text-accent"}`}>
            {finalEyebrow}
          </p>
          <h2 className="section-heading break-words">{finalTitle}</h2>
          {finalSub && <p className="text-sm text-muted mt-2 max-w-2xl break-words">{finalSub}</p>}
          {finalContent && (
            <p className="text-sm text-ink/80 mt-1.5 max-w-2xl break-words">{finalContent}</p>
          )}
        </div>
        {showCta ? (
          <div className="flex flex-wrap items-center gap-3">
            {right}
            <a
              href={ctaHref}
              className="rounded-lg bg-brand px-4 py-2 text-xs font-extrabold text-white transition hover:opacity-90"
            >
              {ctaLabel}
            </a>
          </div>
        ) : (
          right
        )}
      </div>
    </div>
  );
}
