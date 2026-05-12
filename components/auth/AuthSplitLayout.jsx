"use client";

import Link from "next/link";
import { BrandLogo } from "../ui/BrandLogo";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

export default function AuthSplitLayout({ children }) {
  const { t, dir, isAr } = useI18n();

  const bullets = [t("auth.split.bullet1"), t("auth.split.bullet2"), t("auth.split.bullet3")];

  const brandPanel = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <BrandLogo isAr={isAr} onDark priority className="max-h-10" />
        <h2 className="mt-8 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
          {t("auth.split.headline")}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300">{t("auth.split.sub")}</p>
        <ul className="mt-8 space-y-3 text-sm text-zinc-200">
          {bullets.map((line, idx) => (
            <li key={`auth-split-bullet-${idx}`} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-zinc-500">
        <Link href="/" className="text-zinc-400 underline-offset-2 hover:text-white hover:underline">
          {t("auth.split.backHome")}
        </Link>
      </p>
    </div>
  );

  return (
    <div
      className="relative min-h-dvh overflow-hidden bg-gradient-to-b from-[color-mix(in_srgb,var(--brand-red)_12%,white)] via-zinc-50 to-zinc-100 text-zinc-900"
      dir={dir}
    >
      <div className="grid min-h-dvh w-full lg:grid-cols-2">
        <aside
          className={cn(
            "relative order-2 hidden border-zinc-800 bg-zinc-900 px-8 py-10 text-white lg:order-none lg:flex lg:flex-col lg:justify-center lg:border-e",
          )}
          aria-label={t("auth.split.asideLabel")}
        >
          {brandPanel}
        </aside>

        <div className="relative order-1 flex min-h-0 flex-col bg-gradient-to-b from-white/90 to-zinc-50/95 lg:order-none">
          <div className="border-b border-zinc-200 bg-zinc-900 px-4 py-4 text-white lg:hidden">
            <div className="mx-auto flex max-w-md items-center justify-between gap-3">
              <BrandLogo isAr={isAr} onDark priority className="max-h-8" />
              <Link href="/" className="text-xs font-medium text-zinc-300 underline-offset-2 hover:text-white hover:underline">
                {t("auth.split.backHome")}
              </Link>
            </div>
            <p className="mx-auto mt-2 max-w-md text-xs leading-snug text-zinc-400">{t("auth.split.mobileTeaser")}</p>
          </div>
          <main className="flex flex-1 flex-col">{children}</main>
        </div>
      </div>
    </div>
  );
}
