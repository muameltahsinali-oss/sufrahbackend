"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { AdminTechnicalDetails } from "../../../components/admin/AdminTechnicalDetails";

export default function AdminReportsPage() {
  const { t } = useI18n();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [scheduled, setScheduled] = useState(null);
  const [schedLoading, setSchedLoading] = useState(true);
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
      })
      .finally(() => {
        if (!cancelled) setSchedLoading(false);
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
      await adminApi.requestReportExport({ type: "users_summary", format: "csv" });
      setMsg(t("admin.reports.exportQueued"));
    } catch (e) {
      setErr(e?.message || "Error");
    } finally {
      setLoading(false);
    }
  }

  const scheduledList = Array.isArray(scheduled)
    ? scheduled
    : scheduled && typeof scheduled === "object" && Array.isArray(scheduled.data)
      ? scheduled.data
      : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.reports.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.reports.subtitle")}</p>
      </div>

      <section className="space-y-4 rounded-xl border border-black/5 bg-mist/20 p-4 sm:p-5">
        <p className="text-sm text-graphite">{t("admin.reports.exportHint")}</p>
        <Button type="button" onClick={() => requestExport()} loading={loading}>
          {t("admin.reports.export")}
        </Button>
        {err ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{err}</div>
        ) : null}
        {msg ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">{msg}</div>
        ) : null}
      </section>

      <section className="space-y-3 border-t border-black/10 pt-6">
        <h2 className="text-sm font-semibold text-ink">{t("admin.reports.scheduledTitle")}</h2>
        {schedErr ? (
          <p className="text-sm text-amber-800">{schedErr}</p>
        ) : schedLoading ? (
          <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p>
        ) : scheduledList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-black/15 bg-mist/30 px-4 py-6 text-sm text-graphite">
            {t("admin.reports.scheduledEmpty")}
          </p>
        ) : (
          <AdminTechnicalDetails data={scheduled} />
        )}
      </section>
    </div>
  );
}
