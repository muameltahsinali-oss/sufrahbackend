"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../features/admin/admin.api";
import { useI18n } from "../../lib/i18n/useI18n";

export default function AdminOverviewPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getStatsOverview()
      .then((res) => {
        if (!cancelled) setData(res?.data ?? res);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || "Error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.overview.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.overview.subtitle")}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-medium">{t("admin.api.missing")}</p>
          <p className="mt-1 text-xs opacity-90">{error}</p>
        </div>
      ) : null}

      {data && typeof data === "object" ? (
        <pre className="max-h-[420px] overflow-auto rounded-xl border border-black/10 bg-mist/50 p-4 text-xs text-ink">{JSON.stringify(data, null, 2)}</pre>
      ) : !error ? (
        <p className="text-sm text-graphite">{t("admin.loading")}</p>
      ) : null}
    </div>
  );
}
