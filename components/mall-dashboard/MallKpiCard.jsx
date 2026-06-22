"use client";

function KpiIcon({ name }) {
  const common = { className: "h-5 w-5", fill: "none", viewBox: "0 0 24 24", "aria-hidden": true };
  if (name === "restaurants")
    return (
      <svg {...common}>
        <path d="M3 9h18M3 15h18M8 3v18M16 3v18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  if (name === "active")
    return (
      <svg {...common}>
        <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (name === "visits")
    return (
      <svg {...common}>
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  if (name === "clicks")
    return (
      <svg {...common}>
        <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return null;
}

/**
 * @param {{ label: string, value: string | number, icon?: string, trendLabel?: string, trend?: 'up' | 'down' | null }} props
 */
export default function MallKpiCard({ label, value, icon = "restaurants", trendLabel, trend = null }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-black/8 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-graphite">{label}</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-ink">{value}</p>
          {trendLabel ? (
            <p
              className={`mt-1 text-xs font-medium ${
                trend === "up" ? "text-emerald-600" : trend === "down" ? "text-rose-500" : "text-graphite"
              }`}
            >
              {trend === "up" ? "↑ " : trend === "down" ? "↓ " : ""}
              {trendLabel}
            </p>
          ) : null}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <KpiIcon name={icon} />
        </div>
      </div>
    </div>
  );
}
