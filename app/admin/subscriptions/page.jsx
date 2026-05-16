"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useAdminUxStore } from "../../../store/adminUxStore";
import { Button } from "../../../components/ui/Button";
import { DataTable } from "../../../components/admin/DataTable";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { subscriptionAtRisk } from "../../../lib/admin/subscriptionFilters";
import { filterAssignablePlans, pickPreferredPaidPlanId } from "../../../lib/admin/planPicker";

export default function AdminSubscriptionsListPage() {
  const { t } = useI18n();
  const taskMode = useAdminUxStore((s) => s.taskMode);
  const [rows, setRows] = useState([]);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState("");
  const [planId, setPlanId] = useState("");
  const [clientQuery, setClientQuery] = useState("");
  const [clientHits, setClientHits] = useState([]);
  const [clientSearchBusy, setClientSearchBusy] = useState(false);
  const [pickedClient, setPickedClient] = useState(null);
  const searchTimer = useRef(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [sRes, pRes] = await Promise.all([adminApi.listSubscriptions(), adminApi.listPlans()]);
      const list = sRes?.data?.data ?? sRes?.data ?? [];
      setRows(Array.isArray(list) ? list : []);
      const raw = pRes?.data;
      const plist = filterAssignablePlans(Array.isArray(raw) ? raw : []);
      setPlans(plist);
      setPlanId((prev) => prev || pickPreferredPaidPlanId(plist) || "");
    } catch (e) {
      setError(e?.message || "Error");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (pickedClient) return;
    const q = clientQuery.trim();
    if (q.length < 2) {
      setClientHits([]);
      return;
    }
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(async () => {
      setClientSearchBusy(true);
      try {
        const res = await adminApi.listClients({ search: q });
        const list = res?.data?.data ?? res?.data ?? [];
        setClientHits(Array.isArray(list) ? list.slice(0, 12) : []);
      } catch {
        setClientHits([]);
      } finally {
        setClientSearchBusy(false);
      }
    }, 350);
    return () => window.clearTimeout(searchTimer.current);
  }, [clientQuery, pickedClient]);

  const filteredRows = useMemo(() => {
    if (!taskMode) return rows;
    return rows.filter(subscriptionAtRisk);
  }, [rows, taskMode]);

  function selectClientRow(c) {
    if (!c?.id) return;
    setPickedClient(c);
    setUserId(String(c.id));
    setClientQuery("");
    setClientHits([]);
  }

  function clearClientSelection() {
    setPickedClient(null);
    setUserId("");
    setClientQuery("");
    setClientHits([]);
  }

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
      clearClientSelection();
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
        <p className="mt-2 text-xs text-graphite">
          <Link href="/admin/clients" className="font-medium text-ink underline-offset-2 hover:underline">
            {t("admin.clients.title")} →
          </Link>
        </p>
      </div>

      {taskMode ? (
        <p className="rounded-lg border border-amber-200/80 bg-amber-50/90 px-3 py-2 text-xs text-amber-950">{t("admin.subscriptions.taskHint")}</p>
      ) : null}

      <form onSubmit={onAssign} className="space-y-4 rounded-xl border border-black/5 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("admin.subscriptions.quickTitle")}</h2>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <label className="block text-sm text-graphite">{t("admin.subscriptions.searchClient")}</label>
            {pickedClient ? (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-black/10 bg-mist/30 px-3 py-2 text-sm">
                <span className="font-medium text-ink">{pickedClient.name || "—"}</span>
                {pickedClient.phone ? <span className="text-graphite">{pickedClient.phone}</span> : null}
                <span className="tabular-nums text-xs text-graphite">#{pickedClient.id}</span>
                <Link
                  href={`/admin/clients/${pickedClient.id}`}
                  className="text-xs font-medium text-ink underline-offset-2 hover:underline"
                >
                  {t("admin.clients.view")}
                </Link>
                <Button type="button" size="sm" variant="ghost" onClick={clearClientSelection}>
                  {t("admin.subscriptions.changeClient")}
                </Button>
              </div>
            ) : (
              <>
                <input
                  type="search"
                  value={clientQuery}
                  onChange={(e) => setClientQuery(e.target.value)}
                  placeholder={t("admin.subscriptions.searchPlaceholder")}
                  autoComplete="off"
                  className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm"
                />
                {clientQuery.trim().length > 0 && clientQuery.trim().length < 2 ? (
                  <p className="text-xs text-graphite">{t("admin.subscriptions.searchMin")}</p>
                ) : null}
                {clientSearchBusy ? <p className="text-xs text-graphite">{t("admin.fetch.loading")}</p> : null}
                {!clientSearchBusy && clientQuery.trim().length >= 2 && clientHits.length === 0 ? (
                  <p className="text-xs text-graphite">{t("admin.subscriptions.noMatches")}</p>
                ) : null}
                {clientHits.length > 0 ? (
                  <ul className="max-h-48 overflow-auto rounded-xl border border-black/10 bg-white text-sm shadow-sm">
                    {clientHits.map((c) => (
                      <li key={c.id} className="border-b border-black/5 last:border-0">
                        <button
                          type="button"
                          className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left hover:bg-mist/50"
                          onClick={() => selectClientRow(c)}
                        >
                          <span className="font-medium text-ink">{c.name || "—"}</span>
                          <span className="text-xs text-graphite">
                            {[c.phone, c.plan_name].filter(Boolean).join(" · ") || `ID ${c.id}`}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            )}
          </div>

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
        </div>

        <details className="text-sm">
          <summary className="cursor-pointer text-graphite hover:text-ink">{t("admin.subscriptions.manualIdSection")}</summary>
          <p className="mt-2 text-xs text-graphite">{t("admin.subscriptions.manualIdHint")}</p>
          <label className="mt-2 flex flex-col gap-1">
            <span className="text-graphite">{t("admin.subscriptions.clientId")}</span>
            <input
              type="number"
              min="1"
              value={userId}
              onChange={(e) => {
                setPickedClient(null);
                setUserId(e.target.value);
              }}
              className="h-10 w-40 rounded-xl border border-black/10 px-3"
              placeholder="id"
            />
          </label>
        </details>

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
          filteredRows.length === 0 && rows.length > 0 ? t("admin.subscriptions.empty.filtered") : t("admin.subscriptions.empty")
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
