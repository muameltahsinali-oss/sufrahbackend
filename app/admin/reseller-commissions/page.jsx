"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

function formatUsd(cents, currency) {
  const cur = String(currency || "USD").toUpperCase();
  if (cur === "USD") return `$${(Number(cents || 0) / 100).toFixed(2)}`;
  return `${(Number(cents || 0) / 100).toFixed(2)} ${cur}`;
}

export default function AdminResellerCommissionsPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listResellerCommissions({ status: "pending" });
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

  async function markPaid(id) {
    setBusyId(id);
    try {
      await adminApi.markResellerCommissionPaid(id);
      await load();
    } catch (e) {
      setError(e?.message || t("admin.resellers.error.action"));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/resellers" className="text-sm text-graphite hover:text-ink">{t("admin.resellers.back")}</Link>
        <h1 className="mt-2 text-xl font-semibold text-ink">{t("admin.resellers.commissionsTitle")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.resellers.commissionsSubtitle")}</p>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}
      {!loading && rows.length === 0 ? <p className="text-sm text-graphite">{t("admin.resellers.commissionsEmpty")}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-black/10">
        <table className="min-w-full text-sm">
          <thead className="bg-mist/50">
            <tr className="text-left text-graphite">
              <th className="px-3 py-2">{t("admin.resellers.col.reseller")}</th>
              <th className="px-3 py-2">{t("admin.resellers.col.restaurant")}</th>
              <th className="px-3 py-2">{t("reseller.commissions.col.type")}</th>
              <th className="px-3 py-2">{t("reseller.commissions.col.amount")}</th>
              <th className="px-3 py-2">{t("admin.resellers.col.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-black/5">
                <td className="px-3 py-2">{row.reseller?.name}</td>
                <td className="px-3 py-2">{row.owner?.name}</td>
                <td className="px-3 py-2">{row.type}</td>
                <td className="px-3 py-2 font-medium">{formatUsd(row.amount_cents, row.currency)}</td>
                <td className="px-3 py-2">
                  <Button type="button" size="sm" loading={busyId === row.id} onClick={() => markPaid(row.id)}>{t("admin.resellers.markPaid")}</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
