"use client";

import { cn } from "../ui/cn";

const SEVERITY_STYLES = {
  error: "border-rose-200 bg-rose-50 text-rose-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  info: "border-sky-200 bg-sky-50 text-sky-900",
};

function CardShell({ title, children, className = "" }) {
  return (
    <div className={cn("mt-2 rounded-xl border border-black/8 bg-paper/40 p-3 text-xs", className)}>
      {title ? <p className="mb-2 font-semibold text-ink">{title}</p> : null}
      {children}
    </div>
  );
}

function DiagnosticCard({ card, onAction }) {
  return (
    <CardShell title={card.title}>
      <ul className="space-y-1.5">
        {card.findings?.map((finding) => (
          <li
            key={finding.code}
            className={cn(
              "rounded-lg border px-2.5 py-1.5",
              SEVERITY_STYLES[finding.severity] || SEVERITY_STYLES.info,
            )}
          >
            <span className="font-medium">{finding.severity_label}: </span>
            {finding.message}
          </li>
        ))}
      </ul>
      {card.actions?.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {card.actions.map((action) => (
            <button
              key={action.type + (action.label || "")}
              type="button"
              onClick={() => onAction?.(action)}
              className="rounded-full border border-brand/30 bg-brand/5 px-2.5 py-1 text-[11px] font-medium text-brand hover:bg-brand/10"
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </CardShell>
  );
}

function AnalyticsCard({ card }) {
  return (
    <CardShell title={card.title}>
      {card.kpi ? (
        <div className="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {card.kpi.views != null ? (
            <div className="rounded-lg bg-white px-2 py-1.5 ring-1 ring-black/5">
              <p className="text-[10px] text-ash">Views</p>
              <p className="font-semibold text-ink">{card.kpi.views}</p>
            </div>
          ) : null}
          {card.kpi.orders != null ? (
            <div className="rounded-lg bg-white px-2 py-1.5 ring-1 ring-black/5">
              <p className="text-[10px] text-ash">Orders</p>
              <p className="font-semibold text-ink">{card.kpi.orders}</p>
            </div>
          ) : null}
          {card.highlight ? (
            <div className="col-span-2 rounded-lg bg-brand/5 px-2 py-1.5 ring-1 ring-brand/15 sm:col-span-1">
              <p className="text-[10px] text-brand">Top viewed</p>
              <p className="font-semibold text-ink">{card.highlight.name}</p>
              <p className="text-[10px] text-ash">{card.highlight.views} views</p>
            </div>
          ) : null}
        </div>
      ) : null}
      {card.most_viewed?.length && card.focus !== "sales_tips" ? (
        <ol className="space-y-1">
          {card.most_viewed.map((item, idx) => (
            <li key={item.id || idx} className="flex justify-between gap-2 text-ink">
              <span className="truncate">{idx + 1}. {item.name}</span>
              <span className="shrink-0 text-ash">{item.views}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {card.tips?.length ? (
        <ol className="mt-2 list-decimal space-y-1.5 ps-4 text-ink">
          {card.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ol>
      ) : null}
    </CardShell>
  );
}

function StaticCard({ card, onNavigate }) {
  return (
    <CardShell title={card.title}>
      {card.body ? <p className="mb-2 text-ink">{card.body.replace(/\*\*([^*]+)\*\*/g, "$1")}</p> : null}
      {card.actions?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {card.actions.map((action) => (
            <button
              key={action.href || action.label}
              type="button"
              onClick={() => onNavigate?.(action)}
              className="rounded-full border border-brand/30 bg-brand/5 px-2.5 py-1 text-[11px] font-medium text-brand hover:bg-brand/10"
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </CardShell>
  );
}

export default function AyanCard({ card, onAction, onNavigate }) {
  if (!card?.type) return null;

  if (card.type === "diagnostic") {
    return <DiagnosticCard card={card} onAction={onAction} />;
  }
  if (card.type === "analytics") {
    return <AnalyticsCard card={card} />;
  }
  if (card.type === "static") {
    return <StaticCard card={card} onNavigate={onNavigate} />;
  }
  return null;
}
