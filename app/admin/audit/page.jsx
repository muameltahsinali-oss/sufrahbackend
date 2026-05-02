"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function AdminAuditPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .listAuditLogs()
      .then((res) => {
        const list = res?.data?.data ?? res?.data ?? [];
        if (!cancelled) setRows(Array.isArray(list) ? list : []);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || "Error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-ink">{t("admin.audit.title")}</h1>
      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{t("admin.api.missing")} — {error}</div>
      ) : null}
      {loading ? <p className="text-sm text-graphite">{t("admin.loading")}</p> : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-black/10 text-graphite">
              <th className="py-2 pe-2">Time</th>
              <th className="py-2 pe-2">Action</th>
              <th className="py-2 pe-2">Subject</th>
              <th className="py-2 pe-2">Meta</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-black/5 align-top">
                <td className="py-2 pe-2 whitespace-nowrap">{r.created_at || r.createdAt}</td>
                <td className="py-2 pe-2">{r.action}</td>
                <td className="py-2 pe-2">
                  {r.subject_type}:{r.subject_id}
                </td>
                <td className="py-2 pe-2 font-mono text-[11px]">{JSON.stringify(r.metadata || r.meta || {})}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
