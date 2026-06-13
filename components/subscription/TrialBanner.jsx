"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { isTrialing, trialDaysLeft } from "../../lib/permissions";
import { useUserPlanStore } from "../../store/userPlanStore";
import { cn } from "../ui/cn";

export default function TrialBanner({ className }) {
  const { t, isAr } = useI18n();
  const user = useUserPlanStore((s) => s.user);

  if (!isTrialing(user)) return null;

  const days = trialDaysLeft(user);
  const urgent = days != null && days <= 3;

  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 text-sm",
        urgent
          ? "border-amber-300 bg-amber-50 text-amber-950"
          : "border-sky-200 bg-sky-50 text-sky-950",
        className,
      )}
      role="status"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          {isAr
            ? `تجربة Starter: ${days ?? "—"} ${days === 1 ? "يوم" : "أيام"} متبقية. اشترك قبل انتهاء المدة لتبقى قائمتك نشطة.`
            : `Starter trial: ${days ?? "—"} day${days === 1 ? "" : "s"} left. Subscribe before it ends to keep your menu live.`}
        </p>
        <Link
          href="/dashboard/billing"
          className="inline-flex shrink-0 items-center rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
        >
          {t("billing.payNow") || (isAr ? "اشترك الآن" : "Subscribe now")}
        </Link>
      </div>
    </div>
  );
}
