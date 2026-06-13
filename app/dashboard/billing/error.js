"use client";

import { useEffect } from "react";
import RouteErrorCard, { RouteErrorButton } from "../../../components/ui/RouteErrorCard";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function BillingError({ error, reset }) {
  const { t, isAr } = useI18n();

  useEffect(() => {
    console.error("[billing]", error);
  }, [error]);

  return (
    <RouteErrorCard
      title={isAr ? "تعذّر تحميل الفوترة" : "Could not load billing"}
      description={
        isAr
          ? "حدث خطأ أثناء عرض خطط الاشتراك. أعد المحاولة أو تواصل مع الدعم إذا استمرت المشكلة."
          : "Something went wrong while loading subscription plans. Try again or contact support if this continues."
      }
      primaryAction={
        <RouteErrorButton onClick={() => reset()}>{t("site.error.retry")}</RouteErrorButton>
      }
      secondaryAction={
        <RouteErrorButton href="/dashboard" variant="secondary">
          {isAr ? "العودة للوحة التحكم" : "Back to dashboard"}
        </RouteErrorButton>
      }
    />
  );
}
