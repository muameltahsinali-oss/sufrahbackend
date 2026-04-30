"use client";

import Link from "next/link";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { landingCtaPrimarySm } from "./ctaStyles";

export function MarketingTopBar() {
  const { t, isAr } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight text-ink">
          {isAr ? "طاولة" : "Tawlah"}
        </Link>
        <nav className="flex items-center gap-5 text-sm text-ash">
          <Link href="/" className="transition hover:text-brand">
            {t("landing.nav.home")}
          </Link>
          <Link href="/pricing" className="transition hover:text-brand">
            {t("landing.nav.pricing")}
          </Link>
          <Link href="/contact-us" className="transition hover:text-brand">
            {t("landing.nav.contact")}
          </Link>
          <Link href="/auth/register" className={cn(landingCtaPrimarySm)}>
            {t("landing.cta.createFreeMenu")}
          </Link>
          <LanguageToggle variant="icon" className="ms-1" />
        </nav>
      </div>
    </header>
  );
}
