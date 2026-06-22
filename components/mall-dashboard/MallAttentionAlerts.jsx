"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";

/**
 * @param {{
 *   pendingInvitations?: number,
 *   suspendedRestaurants?: number,
 *   usage?: import("../../lib/mall/mallUsage").normalizeMallUsage extends Function ? ReturnType<import("../../lib/mall/mallUsage").normalizeMallUsage> : object | null,
 * }} props
 */
export default function MallAttentionAlerts({ pendingInvitations = 0, suspendedRestaurants = 0, usage = null }) {
  const { t } = useI18n();
  const alerts = [];

  if (pendingInvitations > 0) {
    alerts.push({
      key: "pending",
      tone: "border-amber-200 bg-amber-50 text-amber-950",
      message: t("mallDash.alerts.pendingInvites").replace("{count}", String(pendingInvitations)),
      href: "/mall-dashboard/restaurants?status=pending",
      cta: t("mallDash.alerts.review"),
    });
  }

  if (suspendedRestaurants > 0) {
    alerts.push({
      key: "suspended",
      tone: "border-rose-200 bg-rose-50 text-rose-950",
      message: t("mallDash.alerts.suspended").replace("{count}", String(suspendedRestaurants)),
      href: "/mall-dashboard/restaurants?status=suspended",
      cta: t("mallDash.alerts.review"),
    });
  }

  if (usage?.restaurantsNearLimit && !usage.restaurantsAtLimit) {
    alerts.push({
      key: "plan-restaurants",
      tone: "border-sky-200 bg-sky-50 text-sky-950",
      message: t("mallDash.alerts.planRestaurants")
        .replace("{used}", String(usage.usage.restaurants))
        .replace("{max}", String(usage.limits.maxRestaurants)),
      href: "/mall-dashboard/billing",
      cta: t("mallDash.alerts.upgrade"),
    });
  }

  if (usage?.promotionsNearLimit && !usage.promotionsAtLimit) {
    alerts.push({
      key: "plan-promotions",
      tone: "border-sky-200 bg-sky-50 text-sky-950",
      message: t("mallDash.alerts.planPromotions")
        .replace("{used}", String(usage.usage.promotions))
        .replace("{max}", String(usage.limits.maxPromotions)),
      href: "/mall-dashboard/billing",
      cta: t("mallDash.alerts.upgrade"),
    });
  }

  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={alert.key}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${alert.tone}`}
        >
          <p className="font-medium">{alert.message}</p>
          <Link href={alert.href} className="shrink-0 font-semibold underline">
            {alert.cta}
          </Link>
        </div>
      ))}
    </div>
  );
}
