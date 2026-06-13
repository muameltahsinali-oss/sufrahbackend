"use client";

import { canConsumeAiQuota } from "../../lib/saas/aiQuotas";
import { useUserPlanStore } from "../../store/userPlanStore";
import { cn } from "../ui/cn";

/**
 * @param {{ metric: import('../../lib/saas/planContract').AI_QUOTAS.starter extends infer T ? keyof T : string, className?: string, label?: string }} props
 */
export default function AiQuotaBadge({ metric, className, label }) {
  const user = useUserPlanStore((s) => s.user);
  const check = canConsumeAiQuota(user, metric);
  const used = check.used ?? 0;
  const limit = check.limit ?? 0;

  if (!limit) return null;

  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const hot = pct >= 90;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-medium",
        hot ? "border-amber-200 bg-amber-50 text-amber-900" : "border-zinc-200 bg-zinc-50 text-zinc-700",
        className,
      )}
      title={label || metric}
    >
      <span>{label || metric}</span>
      <span>
        {used}/{limit}
      </span>
    </div>
  );
}
