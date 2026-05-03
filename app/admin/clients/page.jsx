"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useAdminUxStore } from "../../../store/adminUxStore";
import { Button } from "../../../components/ui/Button";
import { DataTable } from "../../../components/admin/DataTable";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { cn } from "../../../components/ui/cn";
import { clientNeedsAttention, isNewClientRow } from "../../../lib/admin/clientListFilters";

export default function AdminClientsPage() {
  const { t, locale } = useI18n();
  const taskMode = useAdminUxStore((s) => s.taskMode);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  /** @type {'all'|'attention'|'suspended'|'new'} */
  const [preset, setPreset] = useState("all");

  async function fetchClients() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listClients({ search: search.trim() || undefined });
      const list = res?.data?.data ?? res?.data ?? [];
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || "Error");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial
  }, []);

  const effectivePreset = taskMode ? "attention" : preset;

  const filteredRows = useMemo(() => {
    let r = rows;
    if (effectivePreset === "attention") r = r.filter(clientNeedsAttention);
    else if (effectivePreset === "suspended") r = r.filter((x) => String(x?.status || "").toLowerCase() === "suspended");
    else if (effectivePreset === "new") r = r.filter((x) => isNewClientRow(x));
    return r;
  }, [rows, effectivePreset]);

  async function toggleDisable(row) {
    const id = row?.id;
    if (!id) return;
    const suspended = row.status === "suspended";
    setSavingId(id);
    setError("");
    try {
      await adminApi.patchClient(id, {
        suspended_at: suspended ? null : new Date().toISOString(),
        suspension_reason: suspended ? null : "admin",
      });
      await fetchClients();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setSavingId(null);
    }
  }

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(locale === "ar" ? "ar-SA" : "en-SA", { dateStyle: "medium" });
  }

  const presetButtons = /** @type {const} */ ([
    { id: "all", labelKey: "admin.clients.filters.all" },
    { id: "attention", labelKey: "admin.clients.filters.attention" },
    { id: "suspended", labelKey: "admin.clients.filters.suspended" },
    { id: "new", labelKey: "admin.clients.filters.new" },
  ]);

  const emptyHint =
    rows.length > 0 && filteredRows.length === 0 ? t("admin.clients.empty.filteredHint") : undefined;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.clients.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.clients.subtitle")}</p>
      </div>

      {taskMode ? (
        <p className="rounded-lg border border-amber-200/80 bg-amber-50/90 px-3 py-2 text-xs text-amber-950">{t("admin.taskMode.banner")}</p>
      ) : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("admin.clients.filters.hint")}>
        {presetButtons.map((b) => {
          const active = effectivePreset === b.id;
          const disabled = taskMode && b.id !== "attention";
          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={disabled}
              onClick={() => !taskMode && setPreset(b.id)}
              className={cn(
                "min-h-9 rounded-xl border px-3 text-xs font-semibold transition-colors duration-200",
                disabled && "cursor-not-allowed opacity-50",
                active ? "border-ink bg-mist text-ink shadow-sm" : "border-black/10 bg-white text-graphite hover:bg-mist/60",
              )}
            >
              {t(b.labelKey)}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-graphite">{t("admin.clients.filters.hint")}</p>

      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("admin.clients.search")}
          className="h-10 min-w-[200px] flex-1 rounded-xl border border-black/10 px-3 text-sm"
        />
        <Button type="button" variant="secondary" onClick={() => fetchClients()}>
          {t("admin.clients.apply")}
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("admin.api.missing")} — {error}
        </div>
      ) : null}

      <DataTable
        loading={loading}
        emptyLabel={filteredRows.length === 0 && rows.length > 0 ? t("admin.clients.empty.filtered") : t("admin.clients.empty")}
        emptyHint={emptyHint}
        getRowKey={(r) => r.id}
        rows={filteredRows}
        columns={[
          { key: "name", header: t("admin.clients.col.name") },
          {
            key: "status",
            header: t("admin.clients.col.status"),
            cell: (r) => (
              <StatusBadge
                status={r.status}
                label={r.status === "suspended" ? t("admin.clients.status.suspended") : t("admin.clients.status.active")}
              />
            ),
          },
          { key: "plan_name", header: t("admin.clients.col.plan"), cell: (r) => r.plan_name || "—" },
          {
            key: "expiry_date",
            header: t("admin.clients.col.expiry"),
            cell: (r) => formatDate(r.expiry_date),
          },
          {
            key: "branches_count",
            header: t("admin.clients.col.branches"),
            cell: (r) => String(r.branches_count ?? 0),
          },
          {
            key: "actions",
            header: " ",
            className: "w-[200px]",
            cell: (r) => (
              <div className="flex flex-wrap gap-1">
                <Link
                  href={`/admin/clients/${r.id}`}
                  className="inline-flex min-h-8 items-center rounded-lg border border-black/10 bg-white px-2 text-xs font-medium text-ink hover:bg-mist"
                >
                  {t("admin.clients.view")}
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  loading={savingId === r.id}
                  onClick={() => toggleDisable(r)}
                >
                  {r.status === "suspended" ? t("admin.clients.enable") : t("admin.clients.disable")}
                </Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
