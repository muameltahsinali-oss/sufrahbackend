"use client";

import { cn } from "../ui/cn";

const VARIANTS = {
  active: "bg-emerald-50 text-emerald-900 border-emerald-200",
  trialing: "bg-sky-50 text-sky-900 border-sky-200",
  suspended: "bg-zinc-100 text-zinc-800 border-zinc-200",
  past_due: "bg-amber-50 text-amber-900 border-amber-200",
  canceled: "bg-zinc-100 text-zinc-700 border-zinc-200",
  failed: "bg-rose-50 text-rose-900 border-rose-200",
  succeeded: "bg-emerald-50 text-emerald-900 border-emerald-200",
  pending: "bg-amber-50 text-amber-900 border-amber-200",
  default: "bg-mist text-ink border-black/10",
};

/**
 * @param {{ status: string; label?: string; className?: string }} props
 */
export function StatusBadge({ status, label, className }) {
  const key = String(status || "")
    .toLowerCase()
    .replace(/\s+/g, "_");
  const variant = VARIANTS[key] ?? VARIANTS.default;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-medium",
        variant,
        className,
      )}
    >
      {label ?? status}
    </span>
  );
}
