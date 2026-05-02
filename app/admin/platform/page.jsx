"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

export default function AdminPlatformPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    setError("");
    try {
      const res = await adminApi.getPlatformStatus();
      setData(res?.data ?? res);
    } catch (e) {
      setError(e?.message || "Error");
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function toggleMaintenance() {
    setBusy(true);
    setError("");
    try {
      const next = !(data?.maintenance_mode ?? data?.data?.maintenance_mode);
      await adminApi.patchPlatformStatus({
        maintenance_mode: next,
        maintenance_message: next ? "Scheduled maintenance." : null,
      });
      await refresh();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-ink">{t("admin.platform.title")}</h1>
        <Button type="button" variant="secondary" onClick={() => refresh()}>
          {t("admin.users.apply")}
        </Button>
      </div>
      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{t("admin.api.missing")} — {error}</div>
      ) : null}
      {data ? (
        <>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => toggleMaintenance()} loading={busy} variant="secondary">
              {t("admin.platform.toggle")}
            </Button>
          </div>
          <pre className="max-h-[480px] overflow-auto rounded-xl border border-black/10 bg-mist/50 p-4 text-xs">{JSON.stringify(data, null, 2)}</pre>
        </>
      ) : !error ? (
        <p className="text-sm text-graphite">{t("admin.loading")}</p>
      ) : null}
    </div>
  );
}
