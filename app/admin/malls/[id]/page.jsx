"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../../features/admin/admin.api";
import { AdminTabs } from "../../../../components/admin/AdminTabs";
import { DataTable } from "../../../../components/admin/DataTable";
import { StatusBadge } from "../../../../components/admin/StatusBadge";
import { Button } from "../../../../components/ui/Button";
import { Modal } from "../../../../components/ui/Modal";

export default function AdminMallDetailPage() {
  const params = useParams();
  const id = params?.id;
  const [mall, setMall] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Transfer ownership modal
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferEmail, setTransferEmail] = useState("");
  const [transferLoading, setTransferLoading] = useState(false);
  const [transferError, setTransferError] = useState("");
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", slug: "", description: "", status: "active" });

  const load = useCallback(async () => {
    if (!id) return;
    setError("");
    try {
      const res = await adminApi.getMall(id);
      const data = res?.data?.data ?? res?.data;
      setMall(data);
      if (data) {
        setEditForm({
          name: data.name || "",
          slug: data.slug || "",
          description: data.description || "",
          status: data.status || "active",
        });
      }
    } catch (e) {
      setError(e?.message || "Error");
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveMallEdits(e) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setError("");
    try {
      await adminApi.updateMall(id, editForm);
      setEditOpen(false);
      await load();
    } catch (err) {
      setError(err?.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  }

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

  async function openTransferModal() {
    setTransferOpen(true);
    setTransferEmail("");
    setTransferError("");
    setUsersLoading(true);
    try {
      const res = await adminApi.listUsers({ role: "mall_owner", per_page: 50 });
      const list = res?.data?.data ?? res?.data ?? [];
      setUsers(Array.isArray(list) ? list : []);
    } catch {
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  }

  async function handleTransfer(e) {
    e.preventDefault();
    setTransferError("");
    if (!transferEmail.trim()) {
      setTransferError("Please select a user or enter a user ID.");
      return;
    }
    setTransferLoading(true);
    try {
      // Try to match by email or id from the fetched users list
      const input = transferEmail.trim();
      const matched = users.find(
        (u) => u.email === input || String(u.id) === input
      );
      const userId = matched?.id || (/^\d+$/.test(input) ? Number(input) : null);
      if (!userId) {
        setTransferError("No mall_owner user found with that email or ID.");
        setTransferLoading(false);
        return;
      }
      await adminApi.transferMallOwnership(id, { new_owner_user_id: userId });
      setTransferOpen(false);
      await load();
    } catch (err) {
      setTransferError(err?.message || "Transfer failed.");
    } finally {
      setTransferLoading(false);
    }
  }

  if (!id) return null;

  const owner = mall?.owner;
  const sub = owner?.subscription;
  const plan = sub?.plan;
  const menus = Array.isArray(mall?.menus) ? mall.menus : [];

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    return isNaN(d.getTime()) ? "—" : d.toLocaleString();
  }

  return (
    <div className="space-y-6">
      {/* Back + header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link href="/admin/malls" className="text-xs font-medium text-graphite hover:text-ink transition-colors">
            ← Back to Malls
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-ink">{mall?.name || "—"}</h1>
          {mall?.slug && (
            <p className="mt-0.5 text-xs text-graphite font-mono">/{mall.slug}</p>
          )}
        </div>
        {mall ? (
          <div className="flex flex-wrap items-center gap-2">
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
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
              Edit Mall
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={openTransferModal}
            >
              Transfer Ownership
            </Button>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      {!mall && !error ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-black/5" />
            ))}
          </div>
        </div>
      ) : null}

      {mall ? (
        <>
          {/* KPI Cards */}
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
                      <dd className="font-medium font-mono">{mall.slug}</dd>
                    </div>
                    <div>
                      <dt className="text-graphite">Created At</dt>
                      <dd>{formatDate(mall.created_at)}</dd>
                    </div>
                    <div>
                      <dt className="text-graphite">Status</dt>
                      <dd><StatusBadge status={mall.status} /></dd>
                    </div>
                    <div className="sm:col-span-2 mt-4">
                      <h3 className="font-semibold text-ink mb-2">Owner Details</h3>
                      <div className="rounded-xl border border-black/5 bg-mist/40 px-4 py-3 text-sm space-y-1">
                        <p><span className="text-graphite">Name:</span> <span className="font-medium">{owner?.name || "—"}</span></p>
                        <p><span className="text-graphite">Email:</span> <span className="font-medium">{owner?.email || "—"}</span></p>
                        <p><span className="text-graphite">Phone:</span> <span className="font-medium font-mono">{owner?.phone || "—"}</span></p>
                        <p><span className="text-graphite">User ID:</span> <span className="font-medium font-mono text-xs">{owner?.id || "—"}</span></p>
                      </div>
                    </div>
                    {sub ? (
                      <div className="sm:col-span-2">
                        <h3 className="font-semibold text-ink mb-2">Subscription</h3>
                        <div className="rounded-xl border border-black/5 bg-mist/40 px-4 py-3 text-sm space-y-1">
                          <p><span className="text-graphite">Plan:</span> <span className="font-medium">{plan?.name || "—"}</span></p>
                          <p><span className="text-graphite">Status:</span> <StatusBadge status={sub.status} /></p>
                          <p><span className="text-graphite">Starts:</span> {sub.starts_at ? new Date(sub.starts_at).toLocaleDateString() : "—"}</p>
                          <p><span className="text-graphite">Expires:</span> {sub.expires_at ? new Date(sub.expires_at).toLocaleDateString() : "—"}</p>
                        </div>
                      </div>
                    ) : null}
                  </dl>
                ),
              },
              {
                id: "restaurants",
                label: `Restaurants (${menus.length})`,
                content: (
                  <DataTable
                    emptyLabel="No restaurants currently registered in this mall."
                    getRowKey={(r) => r.id}
                    rows={menus}
                    columns={[
                      { key: "name", header: "Restaurant Name", cell: (r) => r.name || "—" },
                      { key: "slug", header: "Slug", cell: (r) => <span className="font-mono text-xs">{r.slug || "—"}</span> },
                      { key: "pivot_status", header: "Status", cell: (r) => <StatusBadge status={r.pivot?.status || "unknown"} /> },
                      { key: "joined_at", header: "Joined", cell: (r) => r.pivot?.joined_at ? new Date(r.pivot.joined_at).toLocaleDateString() : "—" },
                    ]}
                  />
                ),
              },
            ]}
          />
        </>
      ) : null}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Mall">
        <form onSubmit={saveMallEdits} className="space-y-4">
          <input
            type="text"
            value={editForm.name}
            onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Mall name"
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            value={editForm.slug}
            onChange={(e) => setEditForm((f) => ({ ...f, slug: e.target.value }))}
            placeholder="Slug"
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm font-mono"
          />
          <textarea
            value={editForm.description}
            onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Description"
            rows={3}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm"
          />
          <select
            value={editForm.status}
            onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm"
          >
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save</Button>
          </div>
        </form>
      </Modal>

      {/* Transfer Ownership Modal */}
      <Modal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transfer Mall Ownership"
      >
        <form onSubmit={handleTransfer} className="space-y-4">
          <p className="text-sm text-graphite">
            Transfer ownership of <strong className="text-ink">{mall?.name}</strong> to another mall_owner account.
          </p>

          {transferError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {transferError}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-graphite mb-1.5">
              New Owner Email or User ID
            </label>
            {usersLoading ? (
              <div className="h-10 animate-pulse rounded-xl bg-black/5" />
            ) : (
              <>
                <input
                  type="text"
                  value={transferEmail}
                  onChange={(e) => setTransferEmail(e.target.value)}
                  placeholder="Email address or user ID..."
                  className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  list="transfer-users-list"
                />
                {users.length > 0 && (
                  <datalist id="transfer-users-list">
                    {users.filter(u => u.id !== mall?.owner?.id).map(u => (
                      <option key={u.id} value={u.email}>{u.name} ({u.email})</option>
                    ))}
                  </datalist>
                )}
                {users.length === 0 && (
                  <p className="mt-1.5 text-xs text-graphite">No other mall_owner accounts found. Enter a user ID manually.</p>
                )}
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setTransferOpen(false)} disabled={transferLoading}>
              Cancel
            </Button>
            <Button type="submit" loading={transferLoading}>
              Transfer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
