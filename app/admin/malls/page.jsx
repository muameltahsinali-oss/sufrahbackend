"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { DataTable } from "../../../components/admin/DataTable";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { useRouter } from "next/navigation";

export default function AdminMallsPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  async function fetchMalls() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listMalls({ search: search.trim() || undefined });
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
    fetchMalls();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggleSuspend(row) {
    const id = row?.id;
    if (!id) return;
    const suspended = row.status === "suspended";
    setSavingId(id);
    setError("");
    try {
      if (suspended) {
        await adminApi.reactivateMall(id);
      } else {
        await adminApi.suspendMall(id);
      }
      await fetchMalls();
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">Malls</h1>
          <p className="mt-1 text-sm text-graphite">Manage platform malls and their subscriptions.</p>
        </div>
        <Button
          type="button"
          onClick={() => router.push('/admin/malls/create')}
        >
          Create Mall
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={"Search malls..."}
          className="h-10 min-w-[200px] flex-1 rounded-xl border border-black/10 px-3 text-sm"
        />
        <Button type="button" variant="secondary" onClick={() => fetchMalls()}>
          {"Apply"}
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
        </div>
      ) : null}

      <DataTable
        loading={loading}
        emptyLabel={"No malls found."}
        getRowKey={(r) => r.id}
        rows={rows}
        columns={[
          { key: "name", header: "Mall Name" },
          { key: "owner_name", header: "Owner", cell: (r) => r.owner?.name || "—" },
          {
            key: "status",
            header: "Status",
            cell: (r) => (
              <StatusBadge
                status={r.status}
                label={r.status === "suspended" ? "Suspended" : "Active"}
              />
            ),
          },
          { key: "restaurant_count", header: "Restaurants", cell: (r) => String(r.restaurant_count ?? 0) },
          {
            key: "created_at",
            header: "Created At",
            cell: (r) => formatDate(r.created_at),
          },
          {
            key: "actions",
            header: " ",
            className: "min-w-[180px] max-w-[220px]",
            cell: (r) => {
              const suspended = String(r?.status || "").toLowerCase() === "suspended";
              return (
                <div className="flex flex-wrap items-center gap-1">
                  <Link
                    href={`/admin/malls/${r.id}`}
                    className="inline-flex min-h-8 items-center rounded-lg border border-black/10 bg-white px-2 text-xs font-medium text-ink hover:bg-mist"
                  >
                    {"View"}
                  </Link>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    loading={savingId === r.id}
                    onClick={() => toggleSuspend(r)}
                  >
                    {suspended ? "Reactivate" : "Suspend"}
                  </Button>
                </div>
              );
            },
          },
        ]}
      />
    </div>
  );
}
