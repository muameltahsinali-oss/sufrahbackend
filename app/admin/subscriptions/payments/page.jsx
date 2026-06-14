"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "../../../../features/admin/admin.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { useAdminUxStore } from "../../../../store/adminUxStore";
import { Button } from "../../../../components/ui/Button";
import { DataTable } from "../../../../components/admin/DataTable";
import { StatusBadge } from "../../../../components/admin/StatusBadge";
import { formatAdminMinorUnits } from "../../../../lib/currencyFormat";
import { cn } from "../../../../components/ui/cn";

export default function AdminPaymentsPage() {
  const { t, locale } = useI18n();
  const taskMode = useAdminUxStore((s) => s.taskMode);

  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  /** @type {'all'|'pending'|'failed'|'succeeded'|'refunded'} */
  const [statusFilter, setStatusFilter] = useState("all");
  const [form, setForm] = useState({
    user_id: "",
    amount: "",
    note: "",
  });

  const load = useCallback(async (filter = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const params = filter !== "all" ? { status: filter } : {};
      const res = await adminApi.listPayments(params);
      const list = res?.data?.data ?? res?.data ?? [];
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || "Error");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void load(statusFilter);
  }, [load, statusFilter]);

  const effectiveFilter = taskMode ? "failed" : statusFilter;

  const filteredRows = useMemo(() => {
    if (effectiveFilter === "all") return rows;
    return rows.filter((r) => String(r?.status || "").toLowerCase() === effectiveFilter);
  }, [rows, effectiveFilter]);

  async function onRecord(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const major = Number(form.amount);
      if (!form.user_id || Number.isNaN(major)) return;
      await adminApi.createPayment({
        user_id: Number(form.user_id),
        amount_cents: Math.round(major * 100),
        currency: "IQD",
        note: form.note || undefined,
        status: "succeeded",
      });
      setForm({ user_id: "", amount: "", note: "" });
      await load(statusFilter);
    } catch (err) {
      setError(err?.message || "Error");
    } finally {
      setSubmitting(false);
    }
  }

  function formatMoney(cents) {
    return formatAdminMinorUnits(cents, "IQD", locale === "ar" ? "ar" : "en");
  }

  const chips = /** @type {const} */ ([
    { id: "all", labelKey: "admin.payments.filter.all" },
    { id: "pending", labelKey: "admin.payments.filter.pending" },
    { id: "succeeded", labelKey: "admin.payments.filter.succeeded" },
    { id: "failed", labelKey: "admin.payments.filter.failed" },
    { id: "refunded", labelKey: "admin.payments.filter.refunded" },
  ]);

  const emptyHint =
    rows.length > 0 && filteredRows.length === 0 ? t("admin.clients.empty.filteredHint") : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.payments.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.payments.subtitle")}</p>
      </div>

      {taskMode ? (
        <p className="rounded-lg border border-amber-200/80 bg-amber-50/90 px-3 py-2 text-xs text-amber-950">{t("admin.payments.taskHint")}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {chips.map((c) => {
          const active = effectiveFilter === c.id;
          const disabled = taskMode && c.id !== "failed";
          return (
            <button
              key={c.id}
              type="button"
              disabled={disabled}
              onClick={() => !taskMode && setStatusFilter(c.id)}
              className={cn(
                "min-h-9 rounded-xl border px-3 text-xs font-semibold transition-colors duration-200",
                disabled && "cursor-not-allowed opacity-50",
                active ? "border-ink bg-mist text-ink shadow-sm" : "border-black/10 bg-white text-graphite hover:bg-mist/60",
              )}
            >
              {t(c.labelKey)}
            </button>
          );
        })}
      </div>

      <form onSubmit={onRecord} className="space-y-3 rounded-xl border border-black/5 bg-mist/30 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("admin.payments.record")}</h2>
        <div className="flex flex-wrap gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.payments.clientId")}</span>
            <input
              type="number"
              min="1"
              value={form.user_id}
              onChange={(e) => setForm((f) => ({ ...f, user_id: e.target.value }))}
              className="h-10 w-40 rounded-xl border border-black/10 px-3"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.payments.amount")}</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="h-10 w-36 rounded-xl border border-black/10 px-3"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.payments.currency")}</span>
            <input
              value="IQD"
              readOnly
              disabled
              className="h-10 w-24 cursor-not-allowed rounded-xl border border-black/10 bg-mist/50 px-3 text-graphite"
            />
          </label>
          <label className="flex min-w-[200px] flex-1 flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.payments.note")}</span>
            <input
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              className="h-10 rounded-xl border border-black/10 px-3"
            />
          </label>
        </div>
        <Button type="submit" loading={submitting}>
          {t("admin.payments.submit")}
        </Button>
      </form>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      <DataTable
        loading={loading}
        emptyLabel={
          filteredRows.length === 0 && rows.length > 0 ? t("admin.payments.empty.filtered") : t("admin.payments.empty")
        }
        emptyHint={emptyHint}
        getRowKey={(r) => r.id}
        rows={filteredRows}
        columns={[
          { key: "id", header: "ID", cell: (r) => String(r.id) },
          { key: "user_id", header: t("admin.payments.col.client"), cell: (r) => String(r.user_id) },
          {
            key: "amount",
            header: t("admin.payments.col.amount"),
            cell: (r) => formatMoney(r.amount_cents),
          },
          {
            key: "paid_at",
            header: t("admin.payments.col.date"),
            cell: (r) => (r.paid_at ? new Date(r.paid_at).toLocaleString() : r.created_at ? new Date(r.created_at).toLocaleString() : "—"),
          },
          {
            key: "status",
            header: t("admin.payments.col.status"),
            cell: (r) => <StatusBadge status={r.status} />,
          },
          {
            key: "source",
            header: t("admin.payments.col.source"),
            cell: (r) => r.source || "—",
          },
          {
            key: "gateway",
            header: t("admin.payments.col.gateway"),
            cell: (r) => r.gateway || "—",
          },
          {
            key: "gateway_status",
            header: t("admin.payments.col.gatewayStatus"),
            cell: (r) => r.gateway_status || "—",
          },
        ]}
      />
    </div>
  );
}
