"use client";

import { useSetupProgress } from "../../lib/dashboard/useSetupProgress";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

/**
 * Compact 4-step setup progress (create menu → items → design → share).
 */
export default function SetupProgressPanel({
  menusCount = 0,
  activeMenuId = null,
  itemsCount = 0,
  className = "",
  variant = "card",
}) {
  const { t } = useI18n();
  const { steps, pct, allComplete } = useSetupProgress({ menusCount, activeMenuId, itemsCount });

  const inner = (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-zinc-900">{t("setup.progress.title")}</div>
        <div className="text-xs font-semibold text-zinc-600">{pct}%</div>
      </div>
      <div className="mt-2 h-2 rounded-full bg-zinc-100">
        <div className="h-2 rounded-full bg-zinc-900 transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-3 grid gap-1.5">
        {steps.map((step) => (
          <div
            key={step.id}
            className={cn("text-xs", step.done ? "text-emerald-700" : "text-zinc-600")}
          >
            {step.done ? "✓" : "○"} {t(`setup.progress.${step.id}`)}
          </div>
        ))}
      </div>
      {allComplete ? (
        <p className="mt-2 text-xs text-emerald-700">{t("setup.progress.allDone")}</p>
      ) : null}
    </>
  );

  if (variant === "inline") {
    return <div className={cn(className)}>{inner}</div>;
  }

  return (
    <div className={cn("rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft", className)}>
      {inner}
    </div>
  );
}
