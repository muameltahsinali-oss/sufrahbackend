"use client";

import { cn } from "../../ui/cn";
import { getStepIndex, getWorkflowSteps } from "../../../lib/orders/workflow";

export default function OrderStatusStepper({ order, menuSettings, t, nextHint }) {
  const steps = getWorkflowSteps(order, menuSettings);
  const current = getStepIndex(order, menuSettings);
  const status = String(order?.status || "").toLowerCase();
  const currentStep = steps[current] ?? status;

  if (status === "cancelled") {
    return (
      <div className="text-xs font-medium text-red-600">{t("order.status.cancelled")}</div>
    );
  }

  const currentLabel = t(`order.status.${currentStep}`);

  return (
    <div className="space-y-1">
      <div className="sm:hidden text-xs text-zinc-600">
        <span className="font-medium text-zinc-800">{t("orders.step.current")}: </span>
        {currentLabel}
      </div>
      <div className="hidden sm:flex flex-wrap items-center gap-1" aria-label={t("orders.subtitle")}>
        {steps.map((step, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <div key={step} className="flex items-center gap-1">
              <span
                className={cn(
                  "h-2 w-2 rounded-full transition",
                  done ? "bg-emerald-500" : active ? "bg-zinc-900 ring-2 ring-zinc-300" : "bg-zinc-200",
                )}
                title={t(`order.status.${step}`)}
              />
              {active ? (
                <span className="text-[11px] font-medium text-zinc-700">{t(`order.status.${step}`)}</span>
              ) : null}
              {index < steps.length - 1 ? <span className="h-px w-3 bg-zinc-200" aria-hidden="true" /> : null}
            </div>
          );
        })}
      </div>
      {nextHint ? (
        <p className="text-[11px] text-zinc-500">
          {t(nextHint.i18nKey)}: <span className="font-medium text-zinc-700">{t(nextHint.actionKey)}</span>
        </p>
      ) : null}
    </div>
  );
}
