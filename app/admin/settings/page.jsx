"use client";

import { useI18n } from "../../../lib/i18n/useI18n";

export default function AdminSettingsPage() {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-ink">{t("admin.settings.title")}</h1>
      <p className="text-sm text-graphite">{t("admin.settings.placeholder")}</p>
    </div>
  );
}
