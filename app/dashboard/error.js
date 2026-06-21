"use client";

import { useEffect, useMemo } from "react";
import RouteErrorCard, { RouteErrorButton } from "../../components/ui/RouteErrorCard";
import { useI18n } from "../../lib/i18n/useI18n";

function isLikelySubscriptionError(error) {
  const msg = String(error?.message || "").toLowerCase();
  const digest = String(error?.digest || "").toLowerCase();
  const combined = `${msg} ${digest}`;
  return (
    combined.includes("subscription") ||
    combined.includes("entitlement") ||
    combined.includes("trial") ||
    combined.includes("billing") ||
    combined.includes("paywall") ||
    combined.includes("403")
  );
}

export default function DashboardError({ error, reset }) {
  const { t, isAr } = useI18n();

  useEffect(() => {
    console.error("[dashboard]", error);
  }, [error]);

  const subscriptionRelated = useMemo(() => isLikelySubscriptionError(error), [error]);

  const description = subscriptionRelated
    ? isAr
      ? "تعذّر تحميل لوحة التحكم. قد يكون السبب انتهاء التجربة أو مشكلة في الاشتراك."
      : "The dashboard could not load. This may be due to an expired trial or a subscription issue."
    : t("site.error.dashboardGeneric");

  return (
    <RouteErrorCard
      title={t("site.error.title")}
      description={description}
      primaryAction={
        <RouteErrorButton onClick={() => reset()}>{t("site.error.retry")}</RouteErrorButton>
      }
      secondaryAction={
        subscriptionRelated ? (
          <RouteErrorButton href="/dashboard/billing" variant="secondary">
            {isAr ? "الفوترة والاشتراك" : "Billing & plan"}
          </RouteErrorButton>
        ) : (
          <RouteErrorButton href="/dashboard" variant="secondary">
            {isAr ? "العودة للرئيسية" : "Back to home"}
          </RouteErrorButton>
        )
      }
    />
  );
}
