"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useParams } from "next/navigation";

export default function Header({ announcement }: { announcement?: string }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams<{ locale: string }>();
  const locale = params.locale;
  const otherLocale = locale === "en" ? "hi" : "en";

  const nav = [
    { href: "/open-ipos", label: t("nav.openIpos") },
    { href: "/upcoming-ipos", label: t("nav.upcoming") },
    { href: "/recently-listed", label: t("nav.recentlyListed") },
    { href: "/gmp", label: t("nav.gmp") },
    { href: "/news", label: t("nav.news") },
    { href: "/faq", label: t("nav.faq") },
  ];

  // The reference design shows the GMP item as the active (red + underlined)
  // entry while the home page is in view.
  const isActive = (href: string) => pathname === href || (pathname === "/" && href === "/gmp");

  return (
    <header className="sticky top-0 z-40">
      {announcement ? (
        <div className="bg-brand text-white text-center text-xs font-bold py-1.5 px-3">
          {announcement}
        </div>
      ) : null}
      <nav className="bg-white border-b border-line">
        <div className="container-site flex items-center justify-between gap-4 h-[72px]">
          <Link href="/" className="flex items-center gap-3 shrink-0" onClick={() => setOpen(false)}>
            <span className="flex flex-col items-center" aria-hidden>
              <span className="w-10 h-10 rounded-xl bg-peach text-brand font-black text-lg flex items-center justify-center">
                {t("brand").charAt(0)}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand mt-1" />
            </span>
            <span>
              <span className="block font-extrabold text-[17px] tracking-tight text-[#111] leading-none">
                {t("brand")}
                <span className="text-brand">.</span>
              </span>
              <span className="block text-[9px] font-extrabold tracking-[0.24em] text-muted mt-1.5">
                IPO • GMP • LISTING
              </span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-7">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`text-[13px] font-bold transition ${
                  isActive(n.href) ? "text-brand" : "text-[#3d3d3b] hover:text-brand"
                }`}
              >
                {n.label}
                <span
                  className={`block h-[2px] rounded-full mt-1 ${
                    isActive(n.href) ? "bg-brand" : "bg-transparent"
                  }`}
                  aria-hidden
                />
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => router.replace(pathname, { locale: otherLocale })}
              className="hidden sm:inline-flex text-[11px] font-extrabold uppercase tracking-wide border border-line-dark rounded-full px-2.5 py-1.5 text-muted hover:border-brand hover:text-brand transition cursor-pointer"
              aria-label={t("common.language")}
            >
              {locale === "en" ? "हिंदी" : "EN"}
            </button>
            <span className="pill-peach hidden md:inline-flex">
              <span className="w-1.5 h-1.5 rounded-full bg-gain" aria-hidden />
              {t("header.marketOpen")}
            </span>
            <Link href="/allotment" className="btn-brand !px-5 !py-2.5 !text-[13px] hidden sm:inline-flex">
              {t("nav.checkAllotment")} →
            </Link>
            <button
              className="lg:hidden p-2 rounded-lg border border-line-dark cursor-pointer"
              onClick={() => setOpen(!open)}
              aria-label={t("nav.menu")}
              aria-expanded={open}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                {open ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-line bg-white">
            <div className="container-site py-3 flex flex-col gap-1">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className={`py-2.5 text-sm font-bold ${
                    isActive(n.href) ? "text-brand" : "text-[#3d3d3b] hover:text-brand"
                  }`}
                >
                  {n.label}
                </Link>
              ))}
              <Link
                href="/allotment"
                onClick={() => setOpen(false)}
                className="btn-brand justify-center mt-2 mb-1"
              >
                {t("nav.checkAllotment")} →
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
