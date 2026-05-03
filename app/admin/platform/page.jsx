"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { AdminTechnicalDetails } from "../../../components/admin/AdminTechnicalDetails";

export default function AdminPlatformPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getPlatformStatus();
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

  async function toggleMaintenance() {
    setBusy(true);
    setError("");
    try {
      const mode = Boolean(data?.maintenance_mode);
      const next = !mode;
      await adminApi.patchPlatformStatus({
        maintenance_mode: next,
        maintenance_message: next ? t("admin.platform.maintenanceMsgDefault") : null,
      });
      await refresh();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setBusy(false);
    }
  }

  const maintenanceOn = Boolean(data?.maintenance_mode);
  const message = data?.maintenance_message;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.platform.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("admin.platform.subtitle")}</p>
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
          <div
            className={`rounded-2xl border px-4 py-4 shadow-sm ${
              maintenanceOn ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50"
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-graphite">{t("admin.platform.maintenance")}</p>
            <p className="mt-2 text-lg font-semibold">
              {maintenanceOn ? t("admin.platform.maintenanceOn") : t("admin.platform.maintenanceOff")}
            </p>
            {message ? <p className="mt-2 text-sm text-graphite">{message}</p> : null}
            <div className="mt-4">
              <Button type="button" onClick={() => toggleMaintenance()} loading={busy} variant="secondary">
                {maintenanceOn ? t("admin.platform.disableMaintenance") : t("admin.platform.enableMaintenance")}
              </Button>
            </div>
          </div>
          <AdminTechnicalDetails data={data} />
        </>
      ) : null}
    </div>
  );
}
