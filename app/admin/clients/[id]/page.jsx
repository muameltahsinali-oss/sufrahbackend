"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "../../../../features/admin/admin.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { AdminTabs } from "../../../../components/admin/AdminTabs";
import { DataTable } from "../../../../components/admin/DataTable";
import { StatusBadge } from "../../../../components/admin/StatusBadge";
import { Button } from "../../../../components/ui/Button";
import { formatAdminMinorUnits } from "../../../../lib/currencyFormat";
import { buildClientWarningFlags, getLastPayment } from "../../../../lib/admin/clientSignals";
import { cn } from "../../../../components/ui/cn";
import { filterAssignablePlans, pickPreferredPaidPlanId } from "../../../../lib/admin/planPicker";

export default function AdminClientDetailPage() {
  const { t, locale } = useI18n();
  const params = useParams();
  const id = params?.id;
  const [bundle, setBundle] = useState(null);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");
  const [planId, setPlanId] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setError("");
    try {
      const [cRes, pRes] = await Promise.all([adminApi.getClient(id), adminApi.listPlans()]);
      setBundle(cRes?.data ?? cRes);
      const planList = pRes?.data;
      const raw = Array.isArray(planList) ? planList : [];
      setPlans(filterAssignablePlans(raw));
    } catch (e) {
      setError(e?.message || "Error");
    }
  }, [id]);

  useEffect(() => {
    setPlanId("");
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!plans.length) return;
    setPlanId((prev) => prev || pickPreferredPaidPlanId(plans) || "");
  }, [plans]);

  async function assignPlan(e) {
    e.preventDefault();
    if (!id || !planId) return;
    setSaving(true);
    setError("");
    try {
      await adminApi.assignSubscription({
        user_id: Number(id),
        plan_id: Number(planId),
        status: "active",
      });
      await load();
    } catch (err) {
      setError(err?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  function formatMoney(cents) {
    return formatAdminMinorUnits(cents, "IQD", locale === "ar" ? "ar" : "en");
  }

  const client = bundle?.client;
  const sub = bundle?.subscription;
  const branches = Array.isArray(bundle?.branches) ? bundle.branches : [];
  const payments = useMemo(() => (Array.isArray(bundle?.payments) ? bundle.payments : []), [bundle]);

  const lastPayment = useMemo(() => getLastPayment(payments), [payments]);

  const warnings = useMemo(
    () => buildClientWarningFlags({ client, subscription: sub, payments }),
    [client, sub, payments],
  );

  const planLabel = sub?.plan?.name || sub?.plan_name || client?.plan_name || t("admin.client.summary.planUnknown");

  if (!id) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link href="/admin/clients" className="text-xs font-medium text-graphite hover:text-ink">
            ← {t("admin.clients.back")}
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-ink">{client?.name || "—"}</h1>
          <p className="text-sm text-graphite">{client?.email || "—"}</p>
          {client?.phone ? (
            <p className="mt-0.5 text-sm">
              <a href={`tel:${client.phone}`} dir="ltr" className="font-mono text-graphite hover:text-ink hover:underline">
                {client.phone}
              </a>
            </p>
          ) : null}
        </div>
        {client ? (
          <StatusBadge
            status={client.suspended_at ? "suspended" : "active"}
            label={client.suspended_at ? t("admin.clients.status.suspended") : t("admin.clients.status.active")}
          />
        ) : null}
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      {!bundle && !error ? <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p> : null}

      {bundle ? (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-ink">{t("admin.client.summary.title")}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">{t("admin.client.summary.status")}</p>
                <div className="mt-2">
                  <StatusBadge
                    status={client?.suspended_at ? "suspended" : "active"}
                    label={
                      client?.suspended_at ? t("admin.clients.status.suspended") : t("admin.clients.status.active")
                    }
                  />
                </div>
              </div>
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">{t("admin.client.summary.subscription")}</p>
                <p className="mt-2 font-semibold text-ink">{planLabel}</p>
                <p className="mt-1 text-xs text-graphite">
                  {sub?.status ? <StatusBadge status={sub.status} /> : null}{" "}
                  {sub?.current_period_end
                    ? new Date(sub.current_period_end).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US")
                    : "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">{t("admin.client.summary.lastPayment")}</p>
                {lastPayment ? (
                  <>
                    <p className="mt-2 font-semibold tabular-nums text-ink">{formatMoney(lastPayment.amount_cents)}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-graphite">
                      {lastPayment.paid_at
                        ? new Date(lastPayment.paid_at).toLocaleString(locale === "ar" ? "ar-SA" : "en-US")
                        : "—"}
                      <StatusBadge status={lastPayment.status} />
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-graphite">{t("admin.client.summary.paymentNone")}</p>
                )}
              </div>
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">{t("admin.client.summary.alerts")}</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{warnings.length}</p>
                <p className="mt-1 text-xs text-graphite">
                  {warnings.length ? t("admin.client.summary.needsReview") : t("admin.client.summary.none")}
                </p>
              </div>
            </div>
          </section>

          {warnings.length ? (
            <ul className="space-y-2">
              {warnings.map((w) => (
                <li
                  key={w.type}
                  className={cn(
                    "rounded-xl border px-4 py-3 text-sm transition-colors duration-200",
                    w.severity === "danger" ? "border-rose-200 bg-rose-50 text-rose-950" : "border-amber-200 bg-amber-50 text-amber-950",
                  )}
                >
                  {t(w.messageKey, w.messageParams || {})}
                </li>
              ))}
            </ul>
          ) : null}

          <AdminTabs
            tabs={[
              {
                id: "info",
                label: t("admin.client.tab.info"),
                content: (
                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-graphite">{t("admin.clients.col.name")}</dt>
                      <dd className="font-medium">{client?.name}</dd>
                    </div>
                    <div>
                      <dt className="text-graphite">{t("common.email")}</dt>
                      <dd className="font-medium">{client?.email || "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-graphite">{t("admin.clients.col.phone")}</dt>
                      <dd className="font-medium">
                        {client?.phone ? (
                          <a href={`tel:${client.phone}`} dir="ltr" className="font-mono hover:underline">
                            {client.phone}
                          </a>
                        ) : (
                          "—"
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-graphite">{t("admin.client.created")}</dt>
                      <dd>{client?.created_at ? new Date(client.created_at).toLocaleString(locale === "ar" ? "ar-SA" : "en-US") : "—"}</dd>
                    </div>
                  </dl>
                ),
              },
              {
                id: "subscription",
                label: t("admin.client.tab.subscription"),
                content: (
                  <div className="space-y-4">
                    {sub ? (
                      <div className="rounded-xl border border-black/5 bg-mist/40 px-4 py-3 text-sm">
                        <p>
                          <span className="text-graphite">{t("admin.subscriptions.status")}: </span>
                          <StatusBadge status={sub.status} />
                        </p>
                        <p className="mt-2 text-graphite">
                          {t("admin.client.periodEnd")}:{" "}
                          {sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : "—"}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-graphite">{t("admin.client.noSubscription")}</p>
                    )}
                    <form onSubmit={assignPlan} className="flex flex-wrap items-end gap-2 rounded-xl border border-black/5 p-4">
                      <label className="flex flex-col gap-1 text-sm">
                        <span className="text-graphite">{t("admin.plans.assign")}</span>
                        <select
                          value={planId}
                          onChange={(e) => setPlanId(e.target.value)}
                          className="h-10 min-w-[200px] rounded-xl border border-black/10 px-3"
                        >
                          <option value="">{t("admin.plans.choose")}</option>
                          {plans.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Button type="submit" loading={saving} disabled={!planId}>
                        {t("admin.plans.apply")}
                      </Button>
                    </form>
                  </div>
                ),
              },
              {
                id: "branches",
                label: t("admin.client.tab.branches"),
                content: (
                  <DataTable
                    emptyLabel={t("admin.client.branchesEmpty")}
                    getRowKey={(r) => r.id}
                    rows={branches}
                    columns={[
                      { key: "name", header: t("admin.clients.col.name") },
                      { key: "slug", header: "Slug" },
                    ]}
                  />
                ),
              },
              {
                id: "payments",
                label: t("admin.client.tab.payments"),
                content: (
                  <DataTable
                    emptyLabel={t("admin.payments.empty")}
                    getRowKey={(r) => r.id}
                    rows={payments}
                    columns={[
                      {
                        key: "paid_at",
                        header: t("admin.payments.col.date"),
                        cell: (r) => (r.paid_at ? new Date(r.paid_at).toLocaleString() : "—"),
                      },
                      {
                        key: "amount",
                        header: t("admin.payments.col.amount"),
                        cell: (r) => formatMoney(r.amount_cents),
                      },
                      {
                        key: "status",
                        header: t("admin.payments.col.status"),
                        cell: (r) => <StatusBadge status={r.status} />,
                      },
                    ]}
                  />
                ),
              },
              {
                id: "activity",
                label: t("admin.client.tab.activity"),
                content: <p className="text-sm text-graphite">{t("admin.client.activityPlaceholder")}</p>,
              },
            ]}
          />
        </>
      ) : null}
    </div>
  );
}
