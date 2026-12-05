import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NewsItem } from "@/lib/types";
import { fmtDateTime } from "@/lib/format";
import SectionHeading from "./SectionHeading";

const CATEGORY_LABELS: Record<string, string> = {
  ipo: "IPO NEWS",
  finance: "FINANCE NEWS",
  market: "MARKET NEWS",
};

export default function NewsCards({ items }: { items: NewsItem[] }) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div>
      <SectionHeading secKey="sec.home.s5"
        eyebrow={t("sections.news.eyebrow")}
        title={t("sections.news.title")}
        subtitle={t("news.subtitle")}
        right={
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#111] hover:text-brand transition"
          >
            {t("news.allStories")}
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </Link>
        }
      />

      <div className="container-site mt-6">
        {items.length === 0 ? (
          <p className="text-sm font-semibold text-muted">{t("common.noData")}</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((n) => (
              <article key={n.id} className="bg-white rounded-xl border border-line overflow-hidden flex flex-col">
                <div className="bg-panel px-4 pt-4 pb-6">
                  <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-[10px] font-extrabold tracking-wider text-brand">
                    {CATEGORY_LABELS[n.category] ?? n.category.toUpperCase()}
                  </span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-[#5f6368] mt-5" aria-hidden>
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                    <path d="M14 3v5h5M9 13h6M9 17h6" />
                  </svg>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-[11px] font-bold text-muted">{fmtDateTime(n.published_at, locale)}</p>
                  <h3 className="font-extrabold text-[15px] text-[#111] mt-1.5 leading-snug break-words">{n.title}</h3>
                  <p className="text-[12px] text-muted mt-2 leading-relaxed line-clamp-3 break-words">{n.excerpt}</p>
                  <Link
                    href={`/news/${n.slug}`}
                    className="text-[12px] font-extrabold text-accent hover:underline mt-auto pt-4"
                  >
                    {t("news.readMore")} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
