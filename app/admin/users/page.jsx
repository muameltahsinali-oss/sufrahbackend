"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

export default function AdminUsersPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  async function fetchUsers() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listUsers({ search: search.trim() || undefined });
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
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial load only
  }, []);

  async function toggleSuspend(user) {
    const id = user?.id;
    if (!id) return;
    const suspended = Boolean(user.suspended_at);
    setSavingId(id);
    setError("");
    try {
      await adminApi.updateUser(id, {
        suspended_at: suspended ? null : new Date().toISOString(),
        suspension_reason: suspended ? null : "admin",
      });
      await fetchUsers();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-ink">{t("admin.users.title")}</h1>

      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("admin.users.search")}
          className="h-10 min-w-[200px] flex-1 rounded-xl border border-black/10 px-3 text-sm"
        />
        <Button type="button" variant="secondary" onClick={() => fetchUsers()}>
          {t("admin.users.apply")}
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("admin.api.missing")} — {error}
        </div>
      ) : null}

      {loading ? <p className="text-sm text-graphite">{t("admin.loading")}</p> : null}

      {!loading && rows.length === 0 && !error ? <p className="text-sm text-graphite">—</p> : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-graphite">
              <th className="py-2 pe-4">ID</th>
              <th className="py-2 pe-4">Email</th>
              <th className="py-2 pe-4">Name</th>
              <th className="py-2 pe-4">Role</th>
              <th className="py-2 pe-4"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-b border-black/5">
                <td className="py-2 pe-4 font-mono text-xs">{u.id}</td>
                <td className="py-2 pe-4">{u.email}</td>
                <td className="py-2 pe-4">{u.name}</td>
                <td className="py-2 pe-4">{u.role}</td>
                <td className="py-2 pe-4">
                  {u.role === "platform_admin" ? (
                    <span className="text-xs text-graphite">—</span>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={savingId === u.id}
                      onClick={() => toggleSuspend(u)}
                    >
                      {u.suspended_at ? t("admin.users.active") : t("admin.users.suspended")}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
