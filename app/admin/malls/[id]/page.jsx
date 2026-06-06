"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../../features/admin/admin.api";
import { AdminTabs } from "../../../../components/admin/AdminTabs";
import { DataTable } from "../../../../components/admin/DataTable";
import { StatusBadge } from "../../../../components/admin/StatusBadge";
import { Button } from "../../../../components/ui/Button";

export default function AdminMallDetailPage() {
  const params = useParams();
  const id = params?.id;
  const [mall, setMall] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setError("");
    try {
      const res = await adminApi.getMall(id);
      setMall(res?.data?.data ?? res?.data);
    } catch (e) {
      setError(e?.message || "Error");
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleSuspend() {
    if (!id || !mall) return;
    setSaving(true);
    setError("");
    try {
      if (mall.status === "suspended") {
        await adminApi.reactivateMall(id);
      } else {
        await adminApi.suspendMall(id);
      }
      await load();
    } catch (err) {
      setError(err?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  if (!id) {
    return null;
  }

  const owner = mall?.owner;
  const sub = owner?.subscription;
  const plan = sub?.plan;
  const menus = Array.isArray(mall?.menus) ? mall.menus : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link href="/admin/malls" className="text-xs font-medium text-graphite hover:text-ink">
            ← Back to Malls
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-ink">{mall?.name || "—"}</h1>
        </div>
        {mall ? (
          <div className="flex items-center gap-2">
            <StatusBadge
              status={mall.status}
              label={mall.status === "suspended" ? "Suspended" : "Active"}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={saving}
              onClick={toggleSuspend}
            >
              {mall.status === "suspended" ? "Reactivate" : "Suspend"}
            </Button>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      {!mall && !error ? <p className="text-sm text-graphite">Loading...</p> : null}

      {mall ? (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-ink">Summary</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">Status</p>
                <div className="mt-2">
                  <StatusBadge
                    status={mall.status}
                    label={mall.status === "suspended" ? "Suspended" : "Active"}
                  />
                </div>
              </div>
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">Subscription</p>
                <p className="mt-2 font-semibold text-ink">{plan?.name || "No Plan"}</p>
                <p className="mt-1 flex flex-wrap gap-2 text-xs text-graphite">
                  {sub?.status ? <StatusBadge status={sub.status} /> : null}
                  {sub?.expires_at ? new Date(sub.expires_at).toLocaleDateString() : "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">Restaurants</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">{menus.length}</p>
              </div>
              <div className="rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/30 p-4 shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-graphite">Owner</p>
                <p className="mt-2 text-sm font-semibold text-ink truncate">{owner?.name || "—"}</p>
                <p className="mt-1 text-xs text-graphite truncate">{owner?.email || "—"}</p>
              </div>
            </div>
          </section>

          <AdminTabs
            tabs={[
              {
                id: "info",
                label: "Mall Information",
                content: (
                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-graphite">Mall Name</dt>
                      <dd className="font-medium">{mall.name}</dd>
                    </div>
                    <div>
                      <dt className="text-graphite">Slug</dt>
                      <dd className="font-medium">{mall.slug}</dd>
                    </div>
                    <div>
                      <dt className="text-graphite">Created At</dt>
                      <dd>{mall.created_at ? new Date(mall.created_at).toLocaleString() : "—"}</dd>
                    </div>
                    <div className="sm:col-span-2 mt-4">
                      <h3 className="font-semibold text-ink mb-2">Owner Details</h3>
                      <div className="rounded-xl border border-black/5 bg-mist/40 px-4 py-3 text-sm">
                        <p><span className="text-graphite">Name:</span> {owner?.name}</p>
                        <p><span className="text-graphite">Email:</span> {owner?.email}</p>
                        <p><span className="text-graphite">Phone:</span> {owner?.phone}</p>
                      </div>
                    </div>
                  </dl>
                ),
              },
              {
                id: "restaurants",
                label: "Restaurants",
                content: (
                  <DataTable
                    emptyLabel={"No restaurants currently registered in this mall."}
                    getRowKey={(r) => r.id}
                    rows={menus}
                    columns={[
                      { key: "name", header: "Restaurant Name", cell: (r) => r.name || "—" },
                    ]}
                  />
                ),
              },
            ]}
          />
        </>
      ) : null}
    </div>
  );
}
