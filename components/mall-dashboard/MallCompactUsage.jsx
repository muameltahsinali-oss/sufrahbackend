"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

/**
 * @param {{ usage: import("../../lib/mall/mallUsage").normalizeMallUsage extends Function ? ReturnType<import("../../lib/mall/mallUsage").normalizeMallUsage> : object | null, className?: string }} props
 */
export default function MallCompactUsage({ usage, className }) {
  const { t } = useI18n();

  if (!usage) return null;

  const items = [
    {
      key: "restaurants",
      label: t("mallDash.usage.restaurants"),
      used: usage.usage.restaurants,
      max: usage.limits.maxRestaurants,
      pct: usage.restaurantsPct,
      atLimit: usage.restaurantsAtLimit,
      nearLimit: usage.restaurantsNearLimit,
    },
    {
      key: "promotions",
      label: t("mallDash.usage.promotions"),
      used: usage.usage.promotions,
      max: usage.limits.maxPromotions,
      pct: usage.promotionsPct,
      atLimit: usage.promotionsAtLimit,
      nearLimit: usage.promotionsNearLimit,
    },
  ];

  return (
    <div className={cn("hidden items-center gap-3 lg:flex", className)}>
      {items.map((item) => {
        const unlimited = item.max >= 999;
        const tone =
          item.atLimit ? "text-amber-700" : item.nearLimit ? "text-sky-700" : "text-graphite";

        return (
          <div key={item.key} className="flex items-center gap-2 text-xs">
            <span className="font-medium text-graphite">{item.label}</span>
            <span className={cn("font-semibold tabular-nums", tone)}>
              {unlimited ? t("mallDash.usage.unlimited") : `${item.used}/${item.max}`}
            </span>
            {!unlimited ? (
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-black/5">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    item.atLimit ? "bg-amber-500" : item.nearLimit ? "bg-sky-500" : "bg-brand",
                  )}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            ) : null}
          </div>
        );
      })}
      {(usage.restaurantsAtLimit || usage.promotionsAtLimit) && (
        <Link href="/mall-dashboard/billing" className="text-xs font-semibold text-brand hover:underline">
          {t("mallDash.alerts.upgrade")}
        </Link>
      )}
    </div>
  );
}
