"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useAdminUxStore } from "../../../store/adminUxStore";
import { Button } from "../../../components/ui/Button";
import { DataTable } from "../../../components/admin/DataTable";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { subscriptionAtRisk } from "../../../lib/admin/subscriptionFilters";

function AdminSubscriptionsContent() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const filterPlanId = searchParams.get("plan_id") ?? "";
  const taskMode = useAdminUxStore((s) => s.taskMode);
  const [rows, setRows] = useState([]);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState("");
  const [planId, setPlanId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const subParams = filterPlanId ? { plan_id: filterPlanId } : {};
      const [sRes, pRes] = await Promise.all([adminApi.listSubscriptions(subParams), adminApi.listPlans()]);
      const list = sRes?.data?.data ?? sRes?.data ?? [];
      setRows(Array.isArray(list) ? list : []);
      const plist = pRes?.data;
      setPlans(Array.isArray(plist) ? plist : []);
    } catch (e) {
      setError(e?.message || "Error");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [filterPlanId]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredPlanLabel = useMemo(() => {
    if (!filterPlanId) return "";
    const id = Number(filterPlanId);
    const p = plans.find((x) => x.id === id);
    return p?.name || `#${filterPlanId}`;
  }, [filterPlanId, plans]);

  const filteredRows = useMemo(() => {
    if (!taskMode) return rows;
    return rows.filter(subscriptionAtRisk);
  }, [rows, taskMode]);

  async function onAssign(e) {
    e.preventDefault();
    if (!userId || !planId) return;
    setSubmitting(true);
    setError("");
    try {
      await adminApi.assignSubscription({
        user_id: Number(userId),
        plan_id: Number(planId),
        status: "active",
      });
      setUserId("");
      setPlanId("");
      await load();
    } catch (err) {
      setError(err?.message || "Error");
    } finally {
      setSubmitting(false);
    }
  }

  const emptyHint =
    rows.length > 0 && filteredRows.length === 0 ? t("admin.clients.empty.filteredHint") : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.subscriptions.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.subscriptions.subtitle")}</p>
      </div>

      {taskMode ? (
        <p className="rounded-lg border border-amber-200/80 bg-amber-50/90 px-3 py-2 text-xs text-amber-950">{t("admin.subscriptions.taskHint")}</p>
      ) : null}

      {filterPlanId ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-sky-50/90 px-4 py-3 text-sm text-sky-950">
          <span>
            {t("admin.subscriptions.filterByPlan", { name: filteredPlanLabel })}
          </span>
          <Link
            href="/admin/subscriptions"
            className="shrink-0 font-semibold text-sky-900 underline decoration-sky-400 underline-offset-2 hover:text-sky-950"
          >
            {t("admin.subscriptions.clearPlanFilter")}
          </Link>
        </div>
      ) : null}

      <form onSubmit={onAssign} className="flex flex-wrap items-end gap-2 rounded-xl border border-black/5 p-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-graphite">{t("admin.subscriptions.clientId")}</span>
          <input
            type="number"
            min="1"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="h-10 w-40 rounded-xl border border-black/10 px-3"
            placeholder="id"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-graphite">{t("admin.subscriptions.plan")}</span>
          <select
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="h-10 min-w-[180px] rounded-xl border border-black/10 px-3"
          >
            <option value="">{t("admin.plans.choose")}</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" loading={submitting} disabled={!userId || !planId}>
          {t("admin.subscriptions.assign")}
        </Button>
      </form>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      <DataTable
        loading={loading}
        emptyLabel={
          filterPlanId && rows.length === 0
            ? t("admin.subscriptions.emptyForPlan")
            : filteredRows.length === 0 && rows.length > 0
              ? t("admin.subscriptions.empty.filtered")
              : t("admin.subscriptions.empty")
        }
        emptyHint={emptyHint}
        getRowKey={(r) => r.id}
        rows={filteredRows}
        columns={[
          { key: "id", header: "ID", cell: (r) => String(r.id) },
          {
            key: "client",
            header: t("admin.clients.col.name"),
            cell: (r) => r.user?.name || r.user?.email || "—",
          },
          {
            key: "plan",
            header: t("admin.clients.col.plan"),
            cell: (r) => r.plan?.name || "—",
          },
          {
            key: "status",
            header: t("admin.subscriptions.status"),
            cell: (r) => <StatusBadge status={r.status} />,
          },
          {
            key: "end",
            header: t("admin.clients.col.expiry"),
            cell: (r) => (r.current_period_end ? new Date(r.current_period_end).toLocaleDateString() : "—"),
          },
        ]}
      />
    </div>
  );
}

export default function AdminSubscriptionsListPage() {
  const { t } = useI18n();
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-black/5 bg-mist/40 px-4 py-8 text-center text-sm text-graphite">
          {t("admin.fetch.loading")}
        </div>
      }
    >
      <AdminSubscriptionsContent />
    </Suspense>
  );
}
