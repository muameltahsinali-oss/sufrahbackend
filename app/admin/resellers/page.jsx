"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

export default function AdminResellersPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listResellers();
      setRows(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || t("admin.resellers.error.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(id, action) {
    setBusyId(id);
    setError("");
    try {
      if (action === "approve") await adminApi.approveReseller(id);
      else if (action === "reject") await adminApi.rejectReseller(id, {});
      else if (action === "suspend") await adminApi.suspendReseller(id, {});
      await load();
    } catch (e) {
      setError(e?.message || t("admin.resellers.error.action"));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.resellers.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("admin.resellers.subtitle")}</p>
        </div>
        <Link href="/admin/reseller-commissions" className="text-sm font-semibold text-brand underline">{t("admin.resellers.commissionsLink")}</Link>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-black/10">
        <table className="min-w-full text-sm">
          <thead className="bg-mist/50">
            <tr className="text-left text-graphite">
              <th className="px-3 py-2">{t("admin.resellers.col.name")}</th>
              <th className="px-3 py-2">{t("admin.resellers.col.email")}</th>
              <th className="px-3 py-2">{t("admin.resellers.col.phone")}</th>
              <th className="px-3 py-2">{t("admin.resellers.col.status")}</th>
              <th className="px-3 py-2">{t("admin.resellers.col.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-black/5">
                <td className="px-3 py-2 font-medium text-ink">{row.name}</td>
                <td className="px-3 py-2">{row.email}</td>
                <td className="px-3 py-2">{row.phone}</td>
                <td className="px-3 py-2">{row.profile?.status || "pending"}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    {row.profile?.status !== "approved" ? (
                      <Button type="button" size="sm" loading={busyId === row.id} onClick={() => act(row.id, "approve")}>{t("admin.resellers.approve")}</Button>
                    ) : null}
                    {row.profile?.status === "pending" ? (
                      <Button type="button" size="sm" variant="secondary" loading={busyId === row.id} onClick={() => act(row.id, "reject")}>{t("admin.resellers.reject")}</Button>
                    ) : null}
                    {row.profile?.status === "approved" ? (
                      <Button type="button" size="sm" variant="secondary" loading={busyId === row.id} onClick={() => act(row.id, "suspend")}>{t("admin.resellers.suspend")}</Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
