"use client";

import { useI18n } from "../../../lib/i18n/useI18n";
import TenantLockedFeatureCard from "../../../components/tenant-dashboard/TenantLockedFeatureCard";

export default function TenantBillingPage() {
  const { t } = useI18n();

  return (
    <TenantLockedFeatureCard
      title={t("tenant.locked.billingTitle")}
      description={t("tenant.locked.billingDesc")}
      backHref="/tenant-dashboard"
      backLabel={t("tenant.locked.back")}
    />
  );
}
