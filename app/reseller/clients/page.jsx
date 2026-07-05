"use client";

import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function ResellerClientsPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await resellerApi.listClients();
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
        <h1 className="text-xl font-semibold text-ink">{t("reseller.clients.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("reseller.clients.subtitle")}</p>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}
      {!loading && rows.length === 0 ? <p className="text-sm text-graphite">{t("reseller.clients.empty")}</p> : null}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-graphite">
              <th className="px-2 py-2">{t("reseller.clients.col.name")}</th>
              <th className="px-2 py-2">{t("reseller.clients.col.phone")}</th>
              <th className="px-2 py-2">{t("reseller.clients.col.paid")}</th>
              <th className="px-2 py-2">{t("reseller.clients.col.subscription")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-black/5">
                <td className="px-2 py-2 font-medium text-ink">{row.name}</td>
                <td className="px-2 py-2 text-graphite">{row.phone}</td>
                <td className="px-2 py-2">{row.has_paid ? t("reseller.clients.paidYes") : t("reseller.clients.paidNo")}</td>
                <td className="px-2 py-2 text-graphite">{row.subscription?.status || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
