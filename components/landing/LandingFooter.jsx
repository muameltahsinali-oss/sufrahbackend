"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const linkClass =
  "text-sm text-zinc-400 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 rounded-sm";

export function LandingFooter({ className, year }) {
  const { t, dir } = useI18n();

  return (
    <footer
      className={cn(
        "safrah-glass-footer relative border-t border-white/[0.08] backdrop-blur-2xl",
        className,
      )}
      dir={dir}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="space-y-4">
            <div className="text-sm font-semibold tracking-tight text-white">{t("landing.badge")}</div>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-500">{t("landing.footer.tagline")}</p>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">{t("landing.footer.col.product")}</div>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/dashboard/create" className={linkClass}>
                  {t("landing.footer.link.create")}
                </Link>
              </li>
              <li>
                <Link href="/dashboard/templates" className={linkClass}>
                  {t("landing.footer.link.templates")}
                </Link>
              </li>
              <li>
                <Link href="/dashboard/billing" className={linkClass}>
                  {t("landing.footer.link.pricing")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">{t("landing.footer.col.explore")}</div>
            <ul className="mt-4 space-y-3">
              <li>
                <a href="#showcase" className={linkClass}>
                  {t("landing.nav.showcase")}
                </a>
              </li>
              <li>
                <a href="#how" className={linkClass}>
                  {t("landing.nav.how")}
                </a>
              </li>
              <li>
                <Link href="/auth/login" className={linkClass}>
                  {t("landing.nav.login")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">{t("landing.footer.col.account")}</div>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/dashboard" className={linkClass}>
                  {t("dash.dashboard")}
                </Link>
              </li>
              <li>
                <span className="text-sm text-zinc-600">{t("landing.footer.legalNote")}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-8 sm:flex-row">
          <p className="text-xs text-zinc-600">{t("landing.footer", { year })}</p>
        </div>
      </div>
    </footer>
  );
}
