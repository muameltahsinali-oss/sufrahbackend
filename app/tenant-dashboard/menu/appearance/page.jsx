"use client";

import { useI18n } from "../../../../lib/i18n/useI18n";
import TenantLockedFeatureCard from "../../../../components/tenant-dashboard/TenantLockedFeatureCard";

export default function TenantMenuAppearancePage() {
  const { t } = useI18n();

  return (
    <TenantLockedFeatureCard
      title={t("tenant.locked.appearanceTitle")}
      description={t("tenant.locked.appearanceDesc")}
      backHref="/tenant-dashboard/menu/settings"
      backLabel={t("tenant.locked.backSettings")}
    />
  );
}
