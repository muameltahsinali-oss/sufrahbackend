"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";

/**
 * @param {{ metric: 'restaurants'|'promotions', used: number, max: number, atLimit?: boolean, nearLimit?: boolean }} props
 */
export default function MallPlanUsageBanner({ metric, used, max, atLimit = false, nearLimit = false }) {
  const { t, isAr } = useI18n();

  if (!atLimit && !nearLimit) return null;

  const unlimited = max >= 999;
  if (unlimited) return null;

  const label =
    metric === "restaurants"
      ? isAr
        ? "المطاعم"
        : "restaurants"
      : isAr
        ? "العروض"
        : "promotions";

  const tone = atLimit ? "border-amber-300 bg-amber-50 text-amber-950" : "border-sky-200 bg-sky-50 text-sky-950";

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${tone}`}>
      <p className="font-semibold">
        {atLimit
          ? isAr
            ? `وصلت لحد ${label} في خطتك (${used}/${max})`
            : `You've reached your plan limit for ${label} (${used}/${max})`
          : isAr
            ? `اقتربت من حد ${label} (${used}/${max})`
            : `You're nearing your ${label} limit (${used}/${max})`}
      </p>
      <p className="mt-1 opacity-90">
        {isAr
          ? "يمكنك المتابعة حالياً، لكن ننصح بترقية الخطة قبل التوسع أكثر."
          : "You can continue for now, but consider upgrading before adding more."}
      </p>
      {atLimit ? (
        <Link href="/mall-dashboard/billing" className="mt-2 inline-block font-semibold underline">
          {isAr ? "ترقية الخطة" : "Upgrade plan"}
        </Link>
      ) : null}
    </div>
  );
}
