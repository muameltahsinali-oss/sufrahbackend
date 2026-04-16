"use client";

import { useMemo } from "react";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import { useI18n } from "../../lib/i18n/useI18n";

export default function BasicProgressCard() {
  const { t } = useI18n();
  const progress = useDashboardUxStore((s) => s.progress);
  const steps = useMemo(
    () => [
      { key: "restaurantInfo", label: t("ux.progress.restaurantInfo") },
      { key: "templateChosen", label: t("ux.progress.templateChosen") },
      { key: "firstItemAdded", label: t("ux.progress.firstItemAdded") },
      { key: "published", label: t("ux.progress.published") },
    ],
    [t],
  );
  const done = steps.filter((s) => progress?.[s.key]).length;
  const pct = Math.round((done / steps.length) * 100);

  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-zinc-950">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("ux.progress.title")}</div>
        <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">{pct}%</div>
      </div>
      <div className="mt-2 h-2 rounded-full bg-zinc-100 dark:bg-white/10">
        <div className="h-2 rounded-full bg-zinc-900 transition-all dark:bg-white" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-3 grid gap-1.5">
        {steps.map((step) => (
          <div key={step.key} className="text-xs text-zinc-600 dark:text-zinc-300">
            {progress?.[step.key] ? "✓" : "○"} {step.label}
          </div>
        ))}
      </div>
    </div>
  );
}
