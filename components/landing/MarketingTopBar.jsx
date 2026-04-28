"use client";

import Link from "next/link";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";

export function MarketingTopBar() {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-zinc-50/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight text-zinc-900">
          Tawlah
        </Link>
        <nav className="flex items-center gap-5 text-sm text-zinc-600">
          <Link href="/" className="transition hover:text-zinc-900">
            {t("landing.nav.home")}
          </Link>
          <Link href="/pricing" className="transition hover:text-zinc-900">
            {t("landing.nav.pricing")}
          </Link>
          <Link href="/contact-us" className="transition hover:text-zinc-900">
            {t("landing.nav.contact")}
          </Link>
          <Link
            href="/auth/register"
            className="rounded-full bg-zinc-900 px-4 py-2 font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-800"
          >
            {t("landing.cta.createFreeMenu")}
          </Link>
          <LanguageToggle variant="icon" className="ms-1" />
        </nav>
      </div>
    </header>
  );
}
