"use client";

import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";

function formatUsd(cents, currency) {
  const cur = String(currency || "USD").toUpperCase();
  if (cur === "USD") return `$${(Number(cents || 0) / 100).toFixed(2)}`;
  return `${(Number(cents || 0) / 100).toFixed(2)} ${cur}`;
}

export default function ResellerCommissionsPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await resellerApi.listCommissions();
        setRows(Array.isArray(res?.data) ? res.data : []);
      } catch (e) {
        setError(e?.message || t("reseller.error.load"));
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("reseller.commissions.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("reseller.commissions.subtitle")}</p>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}
      {!loading && rows.length === 0 ? <p className="text-sm text-graphite">{t("reseller.commissions.empty")}</p> : null}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-graphite">
              <th className="px-2 py-2">{t("reseller.commissions.col.type")}</th>
              <th className="px-2 py-2">{t("reseller.commissions.col.amount")}</th>
              <th className="px-2 py-2">{t("reseller.commissions.col.status")}</th>
              <th className="px-2 py-2">{t("reseller.commissions.col.restaurant")}</th>
              <th className="px-2 py-2">{t("reseller.commissions.col.date")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-black/5">
                <td className="px-2 py-2">{t(`reseller.commissions.type.${row.type}`)}</td>
                <td className="px-2 py-2 font-medium">{formatUsd(row.amount_cents, row.currency)}</td>
                <td className="px-2 py-2">{t(`reseller.commissions.status.${row.status}`)}</td>
                <td className="px-2 py-2 text-graphite">{row.owner?.name || "—"}</td>
                <td className="px-2 py-2 text-graphite">{row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
