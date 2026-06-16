"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";

const leadStatusOrder = ["new", "contacted", "visit_scheduled", "demo_done", "won", "lost"];

export default function RepDashboardPage() {
  const { t } = useI18n();
  const [dashboard, setDashboard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [dashRes, tasksRes, leadsRes] = await Promise.all([
          menuApi.getSalesRepDashboard(),
          menuApi.getSalesRepTasks({ status: "pending" }),
          menuApi.getSalesRepLeads(),
        ]);
        setDashboard(dashRes?.data ?? null);
        setTasks(Array.isArray(tasksRes?.data) ? tasksRes.data.slice(0, 5) : []);
        setLeads(Array.isArray(leadsRes?.data) ? leadsRes.data.slice(0, 5) : []);
      } catch (e) {
        setError(e?.message || t("rep.error.load"));
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  const leadSummary = useMemo(() => {
    const byStatus = dashboard?.leads_by_status && typeof dashboard.leads_by_status === "object" ? dashboard.leads_by_status : {};
    return leadStatusOrder.map((status) => ({ status, count: Number(byStatus?.[status] || 0) }));
  }, [dashboard]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("rep.dashboard.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("rep.dashboard.subtitle")}</p>
        </div>
        <Link
          href="/rep/leads?new=1"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-ink/90"
        >
          {t("rep.leads.add")}
        </Link>
      </div>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/rep/clients" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50" title={t("rep.kpi.clientsHint")}>
          <p className="text-xs text-graphite">{t("rep.kpi.clients")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{dashboard?.clients_count ?? 0}</p>
          <p className="mt-0.5 text-[10px] text-graphite">{t("rep.kpi.clientsHint")}</p>
        </Link>
        <Link href="/rep/tasks" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50">
          <p className="text-xs text-graphite">{t("rep.kpi.tasksToday")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{dashboard?.tasks_today ?? 0}</p>
        </Link>
        <Link href="/rep/tasks" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50">
          <p className="text-xs text-graphite">{t("rep.kpi.tasksPending")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{dashboard?.tasks_pending ?? 0}</p>
        </Link>
        <Link href="/rep/leads" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50">
          <p className="text-xs text-graphite">{t("rep.kpi.leadsByStatus")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{leadSummary.reduce((sum, item) => sum + item.count, 0)}</p>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink">{t("rep.kpi.leadsByStatus")}</h2>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-graphite">{t("common.loading")}</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {leadSummary.map((item) => (
                <Link key={item.status} href={`/rep/leads?status=${encodeURIComponent(item.status)}`} className="rounded-xl border border-black/10 bg-paper px-3 py-2 text-sm transition hover:bg-mist/50">
                  <div className="text-graphite">{t(`sales.lead.status.${item.status}`)}</div>
                  <div className="font-semibold text-ink">{item.count}</div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-ink">{t("rep.tasks.title")}</h2>
          </CardHeader>
          <CardContent className="space-y-2">
            {tasks.length ? (
              tasks.map((task) => (
                <div key={task.id} className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm">
                  <p className="font-medium text-ink">{task.title}</p>
                  <p className="text-xs text-graphite">{task.status}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-graphite">{t("rep.tasks.empty")}</p>
            )}
            <Link href="/rep/tasks" className="inline-flex text-sm font-medium text-ink underline-offset-2 hover:underline">
              {t("common.view")}
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-ink">{t("rep.leads.title")}</h2>
          </CardHeader>
          <CardContent className="space-y-2">
            {leads.length ? (
              leads.map((lead) => (
                <div key={lead.id} className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm">
                  <p className="font-medium text-ink">{lead.restaurant_name}</p>
                  <p className="text-xs text-graphite">{t(`sales.lead.status.${lead.status}`)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-graphite">{t("rep.leads.empty")}</p>
            )}
            <Link href="/rep/leads" className="inline-flex text-sm font-medium text-ink underline-offset-2 hover:underline">
              {t("common.view")}
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
