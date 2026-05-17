"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { salesApi } from "../../features/sales/sales.api";
import { useI18n } from "../../lib/i18n/useI18n";

function StatCard({ label, value }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">{value}</div>
      </CardContent>
    </Card>
  );
}

export default function SalesDashboardPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await salesApi.getDashboard();
        setData(res?.data ?? null);
      } catch (e) {
        setError(e?.message || t("sales.error.load"));
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  const leadsByStatus = data?.leads_by_status && typeof data.leads_by_status === "object" ? data.leads_by_status : {};
  const statuses = ["new", "contacted", "visit_scheduled", "demo_done", "won", "lost"];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("sales.dashboard.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("sales.dashboard.subtitle")}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("sales.kpi.teamReps")} value={String(data?.team_reps_count ?? 0)} />
        <StatCard label={t("sales.kpi.tasksToday")} value={String(data?.tasks_today ?? 0)} />
        <StatCard label={t("sales.kpi.tasksDoneToday")} value={String(data?.tasks_done_today ?? 0)} />
        <StatCard label={t("sales.kpi.targetsPeriod")} value={data?.targets_period || "—"} />
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-ink">{t("sales.dashboard.leadsByStatus")}</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-graphite">{t("common.loading")}</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {statuses.map((status) => (
                <div key={status} className="rounded-xl border border-black/10 bg-paper px-3 py-2 text-sm">
                  <div className="text-graphite">{t(`sales.lead.status.${status}`)}</div>
                  <div className="font-semibold text-ink">{String(leadsByStatus?.[status] ?? 0)}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
