"use client";

import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function ResellerAuditPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await resellerApi.getAuditLogs();
        setRows(Array.isArray(res?.data) ? res.data : []);
      } catch (e) {
        setError(e?.message || t("reseller.audit.error"));
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("reseller.audit.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("reseller.audit.subtitle")}</p>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("reseller.loading")}</p> : (
        <div className="overflow-x-auto rounded-xl border border-black/10">
          <table className="min-w-full text-sm">
            <thead className="bg-mist/50 text-left text-graphite">
              <tr>
                <th className="px-3 py-2">{t("reseller.audit.col.event")}</th>
                <th className="px-3 py-2">{t("reseller.audit.col.time")}</th>
                <th className="px-3 py-2">{t("reseller.audit.col.ip")}</th>
                <th className="px-3 py-2">{t("reseller.audit.col.details")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-black/5 align-top">
                  <td className="px-3 py-2 font-medium text-ink">{row.event_type}</td>
                  <td className="px-3 py-2 whitespace-nowrap text-graphite">{row.created_at ? new Date(row.created_at).toLocaleString() : "—"}</td>
                  <td className="px-3 py-2 text-graphite">{row.ip || "—"}</td>
                  <td className="px-3 py-2 text-xs text-graphite">
                    {row.metadata && typeof row.metadata === "object" ? JSON.stringify(row.metadata) : "—"}
                  </td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-graphite">{t("reseller.audit.empty")}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
