"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

export default function AdminReportsPage() {
  const { t } = useI18n();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [scheduled, setScheduled] = useState(null);
  const [schedErr, setSchedErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    adminApi
      .listScheduledReports()
      .then((res) => {
        if (!cancelled) setScheduled(res?.data ?? res);
      })
      .catch((e) => {
        if (!cancelled) setSchedErr(e?.message || "");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function requestExport() {
    setLoading(true);
    setErr("");
    setMsg("");
    try {
      const res = await adminApi.requestReportExport({ type: "users_summary", format: "csv" });
      setMsg(JSON.stringify(res?.data ?? res, null, 2));
    } catch (e) {
      setErr(e?.message || "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-ink">{t("admin.reports.title")}</h1>
        <p className="text-sm text-graphite">{t("admin.api.missing")}</p>
        <Button type="button" onClick={() => requestExport()} loading={loading}>
          {t("admin.reports.export")}
        </Button>
        {err ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{err}</div> : null}
        {msg ? <pre className="rounded-xl border border-black/10 bg-mist/50 p-4 text-xs">{msg}</pre> : null}
      </div>

      <div className="space-y-2 border-t border-black/10 pt-6">
        <h2 className="text-sm font-semibold text-ink">Scheduled reports (Phase 3)</h2>
        {schedErr ? (
          <p className="text-xs text-graphite">{schedErr}</p>
        ) : scheduled ? (
          <pre className="max-h-[240px] overflow-auto rounded-xl border border-black/10 bg-mist/50 p-4 text-xs">{JSON.stringify(scheduled, null, 2)}</pre>
        ) : (
          <p className="text-xs text-graphite">{t("admin.loading")}</p>
        )}
      </div>
    </div>
  );
}
