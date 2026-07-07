"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

function fmt(cents) {
  return `$${((Number(cents) || 0) / 100).toFixed(2)}`;
}

export default function AdminResellerPayoutsPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listResellerPayoutRequests();
      setRows(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || t("admin.payouts.error.load"));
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
      if (action === "approve") await adminApi.approveResellerPayout(id);
      else if (action === "reject") await adminApi.rejectResellerPayout(id, {});
      else if (action === "paid") await adminApi.markResellerPayoutPaid(id);
      await load();
    } catch (e) {
      setError(e?.message || t("admin.payouts.error.action"));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/resellers" className="text-sm text-graphite hover:text-ink">
          {t("admin.resellers.back")}
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-ink">{t("admin.payouts.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.payouts.subtitle")}</p>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-black/10">
        <table className="min-w-full text-sm">
          <thead className="bg-mist/50">
            <tr className="text-left text-graphite">
              <th className="px-3 py-2">{t("admin.payouts.col.reseller")}</th>
              <th className="px-3 py-2">{t("admin.payouts.col.amount")}</th>
              <th className="px-3 py-2">{t("admin.payouts.col.status")}</th>
              <th className="px-3 py-2">{t("admin.payouts.col.requested")}</th>
              <th className="px-3 py-2">{t("admin.resellers.col.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-black/5">
                <td className="px-3 py-2">{row.reseller?.name || row.reseller_id}</td>
                <td className="px-3 py-2 font-medium">{fmt(row.amount_cents)}</td>
                <td className="px-3 py-2">{row.status}</td>
                <td className="px-3 py-2 text-xs text-graphite">{row.requested_at || "—"}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    {row.status === "pending" ? (
                      <>
                        <Button type="button" size="sm" loading={busyId === row.id} onClick={() => act(row.id, "approve")}>
                          {t("admin.payouts.approve")}
                        </Button>
                        <Button type="button" size="sm" variant="secondary" loading={busyId === row.id} onClick={() => act(row.id, "reject")}>
                          {t("admin.payouts.reject")}
                        </Button>
                      </>
                    ) : null}
                    {row.status === "approved" ? (
                      <Button type="button" size="sm" loading={busyId === row.id} onClick={() => act(row.id, "paid")}>
                        {t("admin.payouts.markPaid")}
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && rows.length === 0 ? <p className="text-sm text-graphite">{t("admin.payouts.empty")}</p> : null}
    </div>
  );
}
