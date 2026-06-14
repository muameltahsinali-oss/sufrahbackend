"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

function initials(name) {
  return (
    String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "—"
  );
}

/**
 * @param {object} props
 * @param {Array<{ id: string; slug: string; name: string; logoUrl?: string | null }>} props.partners
 * @param {boolean} [props.loading]
 */
export function RestaurantsSection({ partners = [], loading = false }) {
  const { t, dir } = useI18n();
  const items = partners.slice(0, 6);

  return (
    <section id="restaurants" className="scroll-mt-24 border-t border-black/5 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8" dir={dir}>
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {t("landing.trusted.title")}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-ash sm:text-base">{t("landing.trusted.sub")}</p>

        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl border border-black/5 bg-mist/40" />
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {items.map((r, i) => {
              const cellClass = cn(
                "group flex min-h-[5.5rem] items-center justify-center rounded-xl border border-black/8 bg-paper px-3 py-4 transition hover:border-brand/25 hover:bg-white hover:shadow-soft",
              );
              const content = r.logoUrl ? (
                <img
                  src={r.logoUrl}
                  alt={r.name}
                  className="max-h-10 max-w-[120px] object-contain opacity-90 transition group-hover:scale-105 group-hover:opacity-100"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 opacity-90 transition group-hover:opacity-100">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-xs font-bold text-brand">
                    {initials(r.name)}
                  </div>
                  <span className="max-w-[100px] truncate text-center text-[11px] font-medium text-ash group-hover:text-ink">
                    {r.name}
                  </span>
                </div>
              );

              return (
                <div key={r.id} className={cellClass} style={{ transitionDelay: `${i * 25}ms` }}>
                  <Link
                    href={`/${r.slug}`}
                    className="flex min-h-[88px] w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-brand/35 rounded-lg"
                  >
                    {content}
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mx-auto mt-8 max-w-md text-center text-sm text-ash">{t("landing.showcase.hint")}</p>
        )}
      </div>
    </section>
  );
}
