"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { salesApi } from "../../features/sales/sales.api";
import { useI18n } from "../../lib/i18n/useI18n";

function StatCard({ label, value, href }) {
  const body = (
    <CardContent className="p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">{value}</div>
    </CardContent>
  );
  return (
    <Card>
      {href ? <Link href={href}>{body}</Link> : body}
    </Card>
  );
}

export default function SalesDashboardPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [funnel, setFunnel] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [dashRes, funnelRes, rankRes] = await Promise.all([
          salesApi.getDashboard(),
          salesApi.getFunnel().catch(() => ({ data: null })),
          salesApi.getRepRanking({ days: 30 }).catch(() => ({ data: [] })),
        ]);
        setData(dashRes?.data ?? null);
        setFunnel(funnelRes?.data ?? null);
        setRanking(Array.isArray(rankRes?.data) ? rankRes.data : []);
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

      {!loading && Number(data?.team_reps_count || 0) === 0 ? (
        <div className="rounded-xl border border-dashed border-black/20 bg-paper px-4 py-3">
          <p className="text-sm font-semibold text-ink">{t("sales.dashboard.onboarding.title")}</p>
          <p className="mt-1 text-sm text-graphite">{t("sales.dashboard.onboarding.subtitle")}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link className="rounded-lg border border-black/10 bg-white px-3 py-1.5 text-ink hover:bg-mist" href="/sales/reps">
              {t("sales.dashboard.onboarding.reps")}
            </Link>
            <Link className="rounded-lg border border-black/10 bg-white px-3 py-1.5 text-ink hover:bg-mist" href="/sales/zones">
              {t("sales.dashboard.onboarding.zones")}
            </Link>
            <Link className="rounded-lg border border-black/10 bg-white px-3 py-1.5 text-ink hover:bg-mist" href="/sales/leads">
              {t("sales.dashboard.onboarding.leads")}
            </Link>
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("sales.kpi.teamReps")} value={String(data?.team_reps_count ?? 0)} href="/sales/reps" />
        <StatCard label={t("sales.kpi.tasksToday")} value={String(data?.tasks_today ?? 0)} href="/sales/tasks" />
        <StatCard label={t("sales.kpi.tasksDoneToday")} value={String(data?.tasks_done_today ?? 0)} href="/sales/tasks" />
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
                <Link key={status} href={`/sales/leads?status=${encodeURIComponent(status)}`} className="rounded-xl border border-black/10 bg-paper px-3 py-2 text-sm hover:bg-mist/60">
                  <div className="text-graphite">{t(`sales.lead.status.${status}`)}</div>
                  <div className="font-semibold text-ink">{String(leadsByStatus?.[status] ?? 0)}</div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-ink">{t("sales.analytics.funnel.title")}</h2>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-graphite">{t("common.loading")}</p>
            ) : funnel ? (
              <div className="space-y-2">
                {statuses.map((status) => (
                  <div key={status} className="flex items-center justify-between rounded-lg border border-black/10 bg-paper px-3 py-2 text-sm">
                    <span className="text-graphite">{t(`sales.lead.status.${status}`)}</span>
                    <span className="font-semibold text-ink">{String(funnel[status] ?? 0)}</span>
                  </div>
                ))}
                <p className="pt-1 text-xs text-graphite">
                  {t("sales.analytics.funnel.rate")}: {String(funnel?._meta?.conversion_rate ?? 0)}%
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-ink">{t("sales.analytics.ranking.title")}</h2>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-graphite">{t("common.loading")}</p>
            ) : ranking.length ? (
              <div className="space-y-2">
                {ranking.slice(0, 8).map((row, idx) => (
                  <div key={row.rep_id} className="flex items-center justify-between rounded-lg border border-black/10 bg-paper px-3 py-2 text-sm">
                    <span className="text-ink">
                      {idx + 1}. {row.rep_name}
                    </span>
                    <span className="text-graphite">
                      {row.conversions} {t("sales.analytics.ranking.conversions")}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-graphite">{t("sales.analytics.ranking.empty")}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
