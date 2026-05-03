"use client";

import Link from "next/link";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function AdminSettingsPage() {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.settings.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.settings.placeholder")}</p>
      </div>
      <ul className="list-inside list-disc space-y-2 text-sm text-graphite">
        <li>
          <Link href="/admin/operations" className="font-medium text-ink underline-offset-2 hover:underline">
            {t("admin.nav.operations")}
          </Link>
        </li>
        <li>
          <Link href="/admin/health" className="font-medium text-ink underline-offset-2 hover:underline">
            {t("admin.nav.health")}
          </Link>
        </li>
        <li>
          <Link href="/admin/platform" className="font-medium text-ink underline-offset-2 hover:underline">
            {t("admin.nav.platform")}
          </Link>
        </li>
        <li>
          <span className="text-graphite">{t("admin.settings.docsHint")}</span>{" "}
          <code className="rounded bg-mist px-1.5 py-0.5 text-xs text-ink">docs/admin/openapi-admin.yaml</code>
        </li>
      </ul>
    </div>
  );
}
