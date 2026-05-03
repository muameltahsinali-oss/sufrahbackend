"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { DataTable } from "../../../components/admin/DataTable";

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
        const inner = res?.data;
        const list = Array.isArray(inner?.data) ? inner.data : Array.isArray(inner) ? inner : [];
        if (!cancelled) setRows(list);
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
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.audit.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.audit.subtitle")}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("admin.api.missing")} — {error}
        </div>
      ) : null}

      <DataTable
        loading={loading}
        emptyLabel={t("admin.audit.empty")}
        getRowKey={(r, i) => r.id ?? `row-${i}`}
        rows={rows}
        columns={[
          {
            key: "time",
            header: t("admin.audit.col.time"),
            cell: (r) => r.created_at || r.createdAt || "—",
          },
          {
            key: "action",
            header: t("admin.audit.col.action"),
            cell: (r) => r.action || "—",
          },
          {
            key: "subject",
            header: t("admin.audit.col.subject"),
            cell: (r) =>
              r.subject_type || r.subject_id ? `${r.subject_type ?? ""}:${r.subject_id ?? ""}` : "—",
          },
          {
            key: "meta",
            header: t("admin.audit.col.meta"),
            cell: (r) => (
              <span className="font-mono text-[11px] text-graphite">
                {JSON.stringify(r.metadata || r.meta || {}, null, 0)}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}
