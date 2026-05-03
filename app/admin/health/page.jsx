"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { AdminTechnicalDetails } from "../../../components/admin/AdminTechnicalDetails";

export default function AdminHealthPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getHealth();
      setData(res?.data ?? res);
    } catch (e) {
      setError(e?.message || "Error");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const ok = data?.database === "ok";
  const driver = data?.driver ?? "—";
  const queue = data?.queue ?? "—";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.health.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("admin.health.subtitle")}</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => refresh()} loading={loading}>
          {t("admin.common.refresh")}
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("admin.api.missing")} — {error}
        </div>
      ) : null}

      {loading && !data ? (
        <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p>
      ) : null}

      {data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div
              className={`rounded-2xl border px-4 py-4 shadow-sm ${
                ok ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-graphite">{t("admin.health.db")}</p>
              <p className="mt-2 text-lg font-semibold">{ok ? t("admin.health.status.ok") : t("admin.health.status.error")}</p>
            </div>
            <div className="rounded-2xl border border-black/5 bg-mist/40 px-4 py-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-graphite">{t("admin.health.driver")}</p>
              <p className="mt-2 font-mono text-sm font-medium text-ink">{driver}</p>
            </div>
            <div className="rounded-2xl border border-black/5 bg-mist/40 px-4 py-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-graphite">{t("admin.health.queue")}</p>
              <p className="mt-2 font-mono text-sm font-medium text-ink">{queue}</p>
            </div>
          </div>
          <AdminTechnicalDetails data={data} />
        </>
      ) : null}
    </div>
  );
}
