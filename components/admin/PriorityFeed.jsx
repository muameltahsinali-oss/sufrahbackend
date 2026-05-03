"use client";

import Link from "next/link";
import { cn } from "../ui/cn";

const URGENCY_STYLES = {
  critical: "border-rose-300/80 bg-gradient-to-br from-rose-50 to-white shadow-sm",
  high: "border-amber-300/80 bg-gradient-to-br from-amber-50 to-white",
  medium: "border-sky-200/90 bg-gradient-to-br from-sky-50/80 to-white",
};

const URGENCY_DOT = {
  critical: "bg-rose-500",
  high: "bg-amber-500",
  medium: "bg-sky-500",
};

/**
 * @param {{
 *   items: {
 *     id: string;
 *     urgency: keyof typeof URGENCY_STYLES;
 *     title: string;
 *     subtitle?: string;
 *     actionLabel: string;
 *     href: string;
 *   }[];
 *   urgencyLabel: (u: string) => string;
 *   emptyTitle: string;
 *   emptyHint: string;
 *   className?: string;
 * }} props
 */
export function PriorityFeed({ items, urgencyLabel, emptyTitle, emptyHint, className }) {
  if (!items?.length) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-dashed border-emerald-200/90 bg-emerald-50/40 px-5 py-10 text-center transition-opacity duration-300",
          className,
        )}
      >
        <p className="text-sm font-semibold text-emerald-950">{emptyTitle}</p>
        <p className="mx-auto mt-2 max-w-md text-xs text-graphite">{emptyHint}</p>
      </div>
    );
  }

  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item, i) => {
        const u = item.urgency in URGENCY_STYLES ? item.urgency : "medium";
        const bar = URGENCY_DOT[u] ?? URGENCY_DOT.medium;
        const panel = URGENCY_STYLES[u] ?? URGENCY_STYLES.medium;
        return (
          <li
            key={item.id}
            className="rounded-2xl border transition-all duration-200 ease-out hover:shadow-md motion-safe:hover:-translate-y-px"
            style={{ animationDelay: `${Math.min(i * 40, 200)}ms` }}
          >
            <div className={cn("flex flex-wrap items-start gap-3 rounded-2xl border p-4", panel)}>
              <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full shadow-sm", bar)} aria-hidden title={urgencyLabel(u)} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-white/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-graphite ring-1 ring-black/5">
                    {urgencyLabel(u)}
                  </span>
                </div>
                <p className="mt-1.5 font-semibold leading-snug text-ink">{item.title}</p>
                {item.subtitle ? (
                  <p className="mt-1 text-xs leading-relaxed text-graphite">{item.subtitle}</p>
                ) : null}
              </div>
              <Link
                href={item.href}
                className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-xl bg-ink px-4 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25"
              >
                {item.actionLabel}
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
