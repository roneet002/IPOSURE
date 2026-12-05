"use client";

import { useSectionText } from "./SettingsContext";

interface Props {
  eyebrow: string;
  title: string;
  subtitle?: string;
  eyebrowColor?: "red" | "orange";
  /** settings override key base, e.g. "sec.home.s1" — eyebrow/title/sub DB se configurable */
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
  const finalEyebrow = useSectionText(secKey ? `${secKey}.eyebrow` : "\u0000none", eyebrow);
  const finalTitle = useSectionText(secKey ? `${secKey}.title` : "\u0000none", title);
  const finalSub = useSectionText(secKey ? `${secKey}.sub` : "\u0000none", subtitle ?? "");
  return (
    <div className="container-site">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="min-w-0">
          <p className={`eyebrow ${eyebrowColor === "red" ? "text-brand" : "text-accent"}`}>
            {finalEyebrow}
          </p>
          <h2 className="section-heading break-words">{finalTitle}</h2>
          {finalSub && <p className="text-sm text-muted mt-2 max-w-2xl break-words">{finalSub}</p>}
        </div>
        {right}
      </div>
    </div>
  );
}
