"use client";

import Link from "next/link";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const links = [
  { href: "#showcase", key: "landing.nav.showcase" },
  { href: "#templates", key: "landing.nav.templates" },
  { href: "#how", key: "landing.nav.how" },
  { href: "#restaurants", key: "landing.nav.trusted" },
];

export function LandingNav({ className }) {
  const { t, dir } = useI18n();

  return (
    <header
      className={cn(
        "safrah-glass-nav fixed inset-x-0 top-0 z-50 border-b border-white/[0.08]",
        className,
      )}
      dir={dir}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-white transition-transform duration-300 hover:scale-[1.02]"
        >
          {t("landing.badge")}
        </Link>
        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition-all duration-300 hover:scale-[1.03] hover:bg-white/[0.06] hover:text-zinc-100"
            >
              {t(l.key)}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="rounded-xl border border-white/[0.1] bg-white/[0.05] p-0.5 shadow-inner shadow-white/[0.04] backdrop-blur-md">
            <LanguageToggle className="border-0 bg-transparent" />
          </div>
          <Link
            href="/auth/login"
            className="hidden text-sm font-medium text-zinc-400 transition-colors duration-300 hover:text-white sm:inline"
          >
            {t("landing.nav.login")}
          </Link>
          <Link href="/auth/register" className="safrah-cta-nav">
            {t("landing.hero.cta")}
          </Link>
        </div>
      </div>
    </header>
  );
}
