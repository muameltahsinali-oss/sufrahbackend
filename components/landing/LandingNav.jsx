"use client";

import Link from "next/link";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const links = [
  { href: "#showcase", key: "landing.nav.showcase" },
  { href: "#how", key: "landing.nav.how" },
  { href: "#restaurants", key: "landing.nav.trusted" },
];

export function LandingNav({ className }) {
  const { t, dir } = useI18n();

  return (
    <header
      className={cn(
        "safrah-glass-nav fixed inset-x-0 top-0 z-50 border-b border-brand/10 bg-paper/90 backdrop-blur-md shadow-sm transition-all duration-300",
        className,
      )}
      dir={dir}
    >
      {/* Subtle Red Top Accent line */}
      <div className="h-[3px] w-full bg-brand" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-ink transition-transform duration-300 hover:scale-[1.02] hover:text-brand"
        >
          {t("landing.badge")}
        </Link>
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ash transition-all duration-300 hover:bg-brand/5 hover:text-brand"
            >
              {t(l.key)}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="rounded-xl border border-brand/10 bg-white/50 p-0.5 shadow-sm backdrop-blur-md">
            <LanguageToggle className="border-0 bg-transparent" />
          </div>
          <Link
            href="/auth/login"
            className="hidden text-sm font-medium text-ash transition-colors duration-300 hover:text-brand sm:inline"
          >
            {t("landing.nav.login")}
          </Link>
          <Link href="/auth/register" className="safrah-cta-nav shadow-md hover:shadow-brand/20 bg-brand text-white border-2 border-brand hover:bg-ink hover:border-ink rounded-lg px-4 py-2 text-sm font-semibold transition duration-300">
            {t("landing.hero.cta")}
          </Link>
        </div>
      </div>
    </header>
  );
}
