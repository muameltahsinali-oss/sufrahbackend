"use client";

import { useEffect } from "react";
import RouteErrorCard, { RouteErrorButton } from "../../components/ui/RouteErrorCard";
import { useI18n } from "../../lib/i18n/useI18n";

export default function DashboardError({ error, reset }) {
  const { t, isAr } = useI18n();

  useEffect(() => {
    console.error("[dashboard]", error);
  }, [error]);

  return (
    <RouteErrorCard
      title={t("site.error.title")}
      description={
        isAr
          ? "تعذّر تحميل لوحة التحكم. قد يكون السبب انتهاء التجربة أو مشكلة مؤقتة في الخادم."
          : "The dashboard could not load. This may be due to an expired trial or a temporary server issue."
      }
      primaryAction={
        <RouteErrorButton onClick={() => reset()}>{t("site.error.retry")}</RouteErrorButton>
      }
      secondaryAction={
        <RouteErrorButton href="/dashboard/billing" variant="secondary">
          {isAr ? "الفوترة والاشتراك" : "Billing & plan"}
        </RouteErrorButton>
      }
    />
  );
}
