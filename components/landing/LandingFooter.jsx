"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const linkClass =
  "text-sm text-zinc-300 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 rounded-sm";

export function LandingFooter({ className, year }) {
  const { t, dir } = useI18n();

  return (
    <footer
      className={cn(
        "relative border-t border-white/10 bg-gradient-to-b from-zinc-900 to-zinc-950 text-white",
        className,
      )}
      dir={dir}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/30 to-transparent" />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">{t("landing.badge")}</p>
              <p className="mt-1 text-sm text-zinc-300">{t("landing.footer.tagline")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/auth/register"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                {t("landing.cta.start")}
              </Link>
              <Link
                href="/contact-us"
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/20 bg-transparent px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {t("landing.footer.link.contact")}
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="space-y-4">
            <div className="text-sm font-semibold tracking-tight text-white">{t("landing.badge")}</div>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-400">{t("landing.footer.tagline")}</p>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">{t("landing.footer.col.product")}</div>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/auth/register?next=%2Fdashboard%2Fcreate" className={linkClass}>
                  {t("landing.footer.link.create")}
                </Link>
              </li>
              <li>
                <Link href="/auth/register?next=%2Fdashboard%2Ftemplates" className={linkClass}>
                  {t("landing.footer.link.templates")}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className={linkClass}>
                  {t("landing.footer.link.pricing")}
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className={linkClass}>
                  {t("landing.footer.link.contact")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">{t("landing.footer.col.explore")}</div>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/#showcase" className={linkClass}>
                  {t("landing.nav.showcase")}
                </Link>
              </li>
              <li>
                <Link href="/#how" className={linkClass}>
                  {t("landing.nav.how")}
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className={linkClass}>
                  {t("landing.nav.login")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">{t("landing.footer.col.account")}</div>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/auth/login?next=%2Fdashboard" className={linkClass}>
                  {t("dash.dashboard")}
                </Link>
              </li>
              <li>
                <span className="text-sm text-zinc-400">{t("landing.footer.legalNote")}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-xs text-zinc-400">{t("landing.footer", { year })}</p>
        </div>
      </div>
    </footer>
  );
}
