"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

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

/**
 * @param {object} props
 * @param {Array<{ id: string; slug: string; name: string; logoUrl?: string | null }>} props.partners
 * @param {boolean} [props.loading]
 */
export function ShowcaseMenusSection({ partners = [], loading = false }) {
  const { t, dir, isAr } = useI18n();
  const items = partners.slice(0, 3);
  const hasAny = items.length > 0;

  return (
    <section id="showcase" className="relative scroll-mt-24 border-t border-black/5 bg-mist/30 px-4 py-16 sm:px-6 sm:py-20 lg:px-8" dir={dir}>
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {t("landing.showcase.title")}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ash sm:text-[15px]">
          {t("landing.showcase.sub")}
        </p>

        {loading ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-xl border border-black/5 bg-white" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {items.map((m, i) => (
              <Link
                key={m.id}
                href={`/${m.slug}`}
                className="group block rounded-xl border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-card"
              >
                <div className="mb-4 flex items-center gap-3">
                  {m.logoUrl ? (
                    <img src={m.logoUrl} alt="" className="h-11 w-11 rounded-lg border border-black/5 object-cover" />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand/10 text-sm font-bold text-brand">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  )}
                  <h3 className="text-base font-semibold text-ink">{m.name}</h3>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-brand">
                  <span>{t("landing.showcase.open")}</span>
                  <ArrowIcon className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:-translate-x-0.5 rtl:rotate-180" />
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && !hasAny ? (
          <p className="mt-8 max-w-lg text-sm leading-relaxed text-ash">{t("landing.showcase.hint")}</p>
        ) : null}
      </div>
    </section>
  );
}
