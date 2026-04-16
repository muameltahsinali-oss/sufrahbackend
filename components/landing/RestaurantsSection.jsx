"use client";

import Link from "next/link";
import { DEFAULT_TRUSTED_RESTAURANTS } from "../../lib/landing/trustedRestaurants";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Reveal } from "./Reveal";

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

export function RestaurantsSection({ trusted = DEFAULT_TRUSTED_RESTAURANTS }) {
  const { t, dir } = useI18n();

  return (
    <section id="restaurants" className="scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8" dir={dir}>
      <div className="mx-auto max-w-6xl">
        <Reveal duration={0.72} y={22}>
          <h2 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">{t("landing.trusted.title")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-zinc-400 sm:text-base">{t("landing.trusted.sub")}</p>
        </Reveal>

        <Reveal className="mt-12" delay={55} duration={0.9} y={32} ease="power3.out">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {trusted.map((r, i) => {
              const slug = String(r.menuSlug || "").trim();
              const hasLink = slug.length > 0;
              const radius = i % 3 === 0 ? "rounded-xl" : i % 3 === 1 ? "rounded-2xl" : "rounded-lg";
              const cellClass = cn(
                "group flex min-h-[5.5rem] items-center justify-center border px-3 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md transition duration-500",
                radius,
                i % 2 === 0 ? "border-white/[0.09] bg-white/[0.035]" : "border-white/[0.06] bg-white/[0.02]",
                hasLink
                  ? "hover:border-violet-500/30 hover:bg-white/[0.08] hover:shadow-[0_0_24px_rgba(139,92,246,0.15)]"
                  : "hover:border-white/20 hover:bg-white/[0.06] hover:shadow-lg",
              );
              const content = r.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.logoUrl} alt="" className="max-h-10 max-w-[120px] object-contain opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
              ) : (
                <div className="flex items-center gap-2.5 opacity-80 transition duration-500 group-hover:opacity-100 group-hover:scale-105">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-900 border border-white/5 shadow-inner">
                    <span className="text-[10px] font-bold bg-gradient-to-br from-zinc-300 to-zinc-500 bg-clip-text text-transparent">
                      {initials(r.name)}
                    </span>
                  </div>
                  <span className="text-[13px] font-medium tracking-wide text-zinc-400 group-hover:text-zinc-200 transition">
                    {r.name}
                  </span>
                </div>
              );

              return (
                <div
                  key={r.id}
                  className={cellClass}
                  style={{ transitionDelay: `${i * 25}ms` }}
                >
                  {hasLink ? (
                    <Link
                      href={`/${slug}`}
                      className="flex min-h-[88px] w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50"
                    >
                      {content}
                    </Link>
                  ) : (
                    content
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
