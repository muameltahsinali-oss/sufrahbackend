"use client";

import Link from "next/link";
import { cn } from "../ui/cn";

const SEVERITY = {
  info: "border-sky-200 bg-sky-50 text-sky-950",
  warning: "border-amber-200 bg-amber-50 text-amber-950",
  danger: "border-rose-200 bg-rose-50 text-rose-950",
};

/**
 * @param {{
 *   alerts: { id: string; severity: string; title: string; body: string; href?: string | null; count?: number }[];
 *   className?: string;
 *   emptyTitle?: string;
 *   emptyHint?: string;
 * }} props
 */
export function AlertsList({ alerts, className, emptyTitle, emptyHint }) {
  if (!alerts?.length) {
    return (
      <div className={cn("rounded-xl border border-dashed border-black/10 bg-mist/30 px-4 py-8 text-center text-sm text-graphite", className)}>
        {emptyTitle ? <p className="font-medium text-ink">{emptyTitle}</p> : <p>—</p>}
        {emptyHint ? <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed">{emptyHint}</p> : null}
      </div>
    );
  }

  return (
    <ul className={cn("space-y-2", className)}>
      {alerts.map((a) => {
        const sev = SEVERITY[a.severity] ?? SEVERITY.info;
        const inner = (
          <div
            className={cn(
              "flex flex-wrap items-start justify-between gap-2 rounded-xl border px-4 py-3 text-sm transition hover:shadow-sm",
              sev,
            )}
          >
            <div>
              <p className="font-semibold">{a.title}</p>
              <p className="mt-0.5 text-xs opacity-90">{a.body}</p>
            </div>
            {typeof a.count === "number" ? (
              <span className="rounded-lg bg-white/60 px-2 py-0.5 text-xs font-semibold tabular-nums">{a.count}</span>
            ) : null}
          </div>
        );

        return (
          <li key={a.id}>
            {a.href ? (
              <Link href={a.href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-black/20 rounded-xl">
                {inner}
              </Link>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}
