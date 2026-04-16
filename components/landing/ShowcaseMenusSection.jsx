"use client";

import Link from "next/link";
import { SHOWCASE_MENUS } from "../../lib/landing/showcaseMenus";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Reveal } from "./Reveal";

function ArrowIcon({ className }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden>
      <path
        d="M5 10h10m0 0l-3.5-3.5M15 10l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShowcaseMenusSection() {
  const { t, dir, locale } = useI18n();
  const hasAnySlug = SHOWCASE_MENUS.some((m) => String(m.slug || "").trim().length > 0);

  return (
    <section id="showcase" className="relative scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8" dir={dir}>
      <div className="mx-auto max-w-6xl lg:-ml-2 lg:mr-4">
        <Reveal duration={0.74} y={24} ease="power3.out">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-start">
            {t("landing.showcase.title")}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-zinc-500 sm:text-[15px] lg:mx-0 lg:text-start">
            {t("landing.showcase.sub")}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-3 sm:gap-4">
          {SHOWCASE_MENUS.map((m, i) => {
            const slug = String(m.slug || "").trim();
            const label = locale === "ar" ? m.label.ar : m.label.en;
            const active = slug.length > 0;

            const inner = (
              <>
                <div
                  className={cn(
                    "mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border text-sm font-semibold",
                    active
                      ? "border-violet-500/35 bg-violet-500/10 text-violet-200"
                      : "border-white/10 bg-white/[0.04] text-zinc-500",
                  )}
                  aria-hidden
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-base font-semibold text-white">{label}</h3>
                <div className="mt-4 flex items-center gap-2 text-sm font-medium">
                  {active ? (
                    <>
                      <span className="text-violet-300">{t("landing.showcase.open")}</span>
                      <ArrowIcon className="h-4 w-4 text-violet-400/90 transition group-hover:translate-x-0.5 rtl:-translate-x-0.5 rtl:rotate-180" />
                    </>
                  ) : (
                    <span className="text-zinc-500">{t("landing.showcase.soon")}</span>
                  )}
                </div>
              </>
            );

            return (
              <Reveal key={m.id} delay={40 + i * 95} duration={0.78 + i * 0.04} y={26 + i * 6} ease={i === 1 ? "power2.inOut" : "power2.out"}>
                {active ? (
                  <Link
                    href={`/${slug}`}
                    className="group block rounded-2xl border border-white/[0.1] bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition duration-300 hover:border-violet-500/40 hover:from-white/[0.12] hover:shadow-lg hover:shadow-violet-500/15"
                  >
                    {inner}
                  </Link>
                ) : (
                  <div
                    className={cn(
                      "rounded-2xl border border-dashed border-white/12 bg-white/[0.03] p-6 backdrop-blur-md",
                      hasAnySlug && "opacity-80",
                    )}
                  >
                    {inner}
                  </div>
                )}
              </Reveal>
            );
          })}
        </div>

        {!hasAnySlug ? (
          <p className="mx-auto mt-8 max-w-lg text-center text-xs leading-relaxed text-zinc-600">
            {t("landing.showcase.hint")}
          </p>
        ) : null}
      </div>
    </section>
  );
}
