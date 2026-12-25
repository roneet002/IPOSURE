"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Footer({
  disclaimer,
  contactEmail,
  socials,
}: {
  disclaimer?: string;
  contactEmail?: string;
  socials?: Record<string, string>;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState("loading");
    try {
      const res = await fetch("/api/public/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  }

  const explore = [
    { href: "/open-ipos", label: t("footer.openIpos") },
    { href: "/upcoming-ipos", label: t("footer.upcomingIpos") },
    { href: "/recently-listed", label: t("footer.recentlyListed") },
    { href: "/performance", label: t("footer.performance") },
  ];
  const learn = [
    { href: "/basics", label: t("footer.ipoBasics") },
    { href: "/calendar", label: t("footer.calendar") },
    { href: "/allotment", label: t("footer.allotmentCheck") },
    { href: "/glossary", label: t("footer.glossary") },
  ];
  const pills = [
    { href: "/open-ipos", label: t("footer.openIpos") },
    { href: "/news", label: t("footer.news") },
    { href: "/allotment", label: t("footer.allotment") },
  ];

  return (
    <footer className="bg-[#f2f4f5] border-t border-line-dark mt-2">
      <div className="container-site py-12">
        <div className="grid gap-10 md:grid-cols-[1.25fr_0.8fr_0.8fr_1.1fr]">
          <div>
            <p className="font-extrabold text-[22px] tracking-tight text-[#111]">
              {t("brand")}
              <span className="text-brand">.</span>
            </p>
            <p className="text-[13px] text-muted mt-3 max-w-xs leading-relaxed">
              {t("footer.about")}
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              {pills.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="inline-flex items-center rounded-full bg-white border border-line px-4 py-2 text-[12px] font-bold text-[#222] hover:border-brand hover:text-brand transition"
                >
                  {p.label}
                </Link>
              ))}
            </div>
            {socials && Object.keys(socials).length > 0 && (
              <div className="flex gap-2 mt-4">
                {Object.entries(socials).map(
                  ([name, url]) =>
                    url && (
                      <a
                        key={name}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-full border border-line-dark bg-white flex items-center justify-center text-xs font-black uppercase hover:border-brand hover:text-brand"
                        aria-label={name}
                      >
                        {name.charAt(0)}
                      </a>
                    )
                )}
              </div>
            )}
          </div>

          <div>
            <p className="text-[11px] font-extrabold tracking-widest text-muted mb-4">
              {t("footer.explore")}
            </p>
            <ul className="space-y-2.5">
              {explore.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[13px] font-semibold text-[#222] hover:text-brand">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-extrabold tracking-widest text-muted mb-4">
              {t("footer.learn")}
            </p>
            <ul className="space-y-2.5">
              {learn.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[13px] font-semibold text-[#222] hover:text-brand">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-line p-5 h-fit">
            <p className="font-extrabold text-[15px] text-[#111]">{t("footer.newsletterTitle")}</p>
            <p className="text-xs text-muted mt-1.5 leading-relaxed">{t("footer.newsletterSubtitle")}</p>
            <form onSubmit={subscribe} className="mt-4 flex flex-col gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("footer.emailPlaceholder")}
                className="w-full rounded-full border border-line-dark bg-white px-4 py-2.5 text-[13px] text-ink outline-none focus:border-brand"
                aria-label="Email"
              />
              <button type="submit" disabled={state === "loading"} className="btn-cta w-full">
                {state === "loading" ? t("common.loading") : t("footer.newsletterCta")}
              </button>
            </form>
            {state === "done" && <p className="text-xs text-gain mt-2 font-bold">{t("footer.newsletterDone")}</p>}
            {state === "error" && <p className="text-xs text-loss mt-2 font-bold">Error — try again.</p>}
          </div>
        </div>

        <div className="border-t border-line-dark mt-10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <p>
            {t("footer.copyright", { year: new Date().getFullYear() })} •{" "}
            <Link href="/about" className="hover:text-brand">{t("footer.aboutLink")}</Link> •{" "}
            <Link href="/privacy" className="hover:text-brand">{t("footer.privacy")}</Link> •{" "}
            <Link href="/terms" className="hover:text-brand">{t("footer.terms")}</Link> •{" "}
            <a href={`mailto:${contactEmail || "hello@moneynaama.com"}`} className="hover:text-brand">
              {t("footer.contact")}
            </a>
          </p>
          <p className="text-center sm:text-right">{disclaimer || t("footer.disclaimer")}</p>
        </div>
      </div>
      <span className="hidden">{locale}</span>
    </footer>
  );
}
