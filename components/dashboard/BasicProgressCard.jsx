"use client";

import { useMemo } from "react";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import { useI18n } from "../../lib/i18n/useI18n";
import { getAuthUser } from "../../lib/authSession";

export default function BasicProgressCard() {
  const { t } = useI18n();
  const progress = useDashboardUxStore((s) => s.progress);
  const onboardingByUser = useDashboardUxStore((s) => s.onboardingByUser);
  const userId = String(getAuthUser()?.id || "");
  const onboarding = userId ? onboardingByUser?.[userId] : null;
  const entryChosen = onboarding?.entryChosen || null;
  const steps = useMemo(
    () => {
      const shared = [
        { key: "firstItemAdded", label: t("ux.progress.firstItemAdded"), done: Boolean(progress?.firstItemAdded) },
        { key: "published", label: t("ux.progress.published"), done: Boolean(progress?.published || onboarding?.published) },
      ];
      if (entryChosen === "ai") {
        return [
          { key: "entryChosen", label: t("ux.progress.pathChosen"), done: true },
          { key: "aiCompleted", label: t("ux.progress.aiReady"), done: Boolean(onboarding?.aiCompleted) },
          ...shared,
        ];
      }
      return [
        { key: "restaurantInfo", label: t("ux.progress.restaurantInfo"), done: Boolean(progress?.restaurantInfo) },
        { key: "templateChosen", label: t("ux.progress.templateChosen"), done: Boolean(progress?.templateChosen) },
        ...shared,
      ];
    },
    [entryChosen, onboarding?.aiCompleted, onboarding?.published, progress?.firstItemAdded, progress?.published, progress?.restaurantInfo, progress?.templateChosen, t],
  );
  const done = steps.filter((s) => s.done).length;
  const pct = Math.round((done / steps.length) * 100);

  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-zinc-900">{t("ux.progress.title")}</div>
        <div className="text-xs font-semibold text-zinc-600">{pct}%</div>
      </div>
      <div className="mt-2 h-2 rounded-full bg-zinc-100">
        <div className="h-2 rounded-full bg-zinc-900 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-3 grid gap-1.5">
        {steps.map((step) => (
          <div key={step.key} className="text-xs text-zinc-600">
            {step.done ? "✓" : "○"} {step.label}
          </div>
        ))}
      </div>
    </div>
  );
}
