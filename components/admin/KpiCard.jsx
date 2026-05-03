"use client";

import { cn } from "../ui/cn";

/**
 * @param {{ label: string; value: string | number; trend?: { direction?: string; percent?: number; label?: string } | null; className?: string }} props
 */
export function KpiCard({ label, value, trend, className }) {
  const dir = trend?.direction;
  const showTrend =
    trend &&
    typeof trend.percent === "number" &&
    trend.percent !== undefined &&
    trend.direction &&
    trend.direction !== "flat";

  return (
    <div
      className={cn(
        "rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-5",
        className,
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-graphite">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{value}</p>
      {showTrend ? (
        <p
          className={cn(
            "mt-2 flex items-center gap-1 text-xs font-medium",
            dir === "up" && "text-emerald-700",
            dir === "down" && "text-rose-700",
            dir === "flat" && "text-graphite",
          )}
        >
          <span aria-hidden="true">{dir === "up" ? "↑" : dir === "down" ? "↓" : "→"}</span>
          <span>
            {trend.percent}%
            {trend.label ? ` · ${trend.label}` : ""}
          </span>
        </p>
      ) : trend?.label ? (
        <p className="mt-2 text-xs text-graphite">{trend.label}</p>
      ) : null}
    </div>
  );
}
