"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function AdminErrorsPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    adminApi
      .listErrors()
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
      <h1 className="text-xl font-semibold text-ink">{t("admin.errors.title")}</h1>
      <p className="text-sm text-graphite">{t("admin.errors.hint")}</p>
      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{t("admin.api.missing")} — {error}</div>
      ) : null}
      {data ? (
        <pre className="max-h-[520px] overflow-auto rounded-xl border border-black/10 bg-mist/50 p-4 text-xs">{JSON.stringify(data, null, 2)}</pre>
      ) : !error ? (
        <p className="text-sm text-graphite">{t("admin.loading")}</p>
      ) : null}
    </div>
  );
}
