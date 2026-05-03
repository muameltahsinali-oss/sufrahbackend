"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { AdminTechnicalDetails } from "../../../components/admin/AdminTechnicalDetails";

export default function AdminErrorsPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .listErrors()
      .then((res) => {
        if (!cancelled) setData(res?.data ?? res);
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

  const items = Array.isArray(data?.items) ? data.items : [];
  const source = data?.source;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.errors.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.errors.hint")}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("admin.api.missing")} — {error}
        </div>
      ) : null}

      {loading ? <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p> : null}

      {!loading && data ? (
        <>
          {source ? (
            <p className="text-xs text-graphite">
              {t("admin.errors.source")}: <span className="font-mono">{String(source)}</span>
            </p>
          ) : null}
          {items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-black/15 bg-mist/30 px-4 py-8 text-center text-sm text-graphite">
              {t("admin.errors.empty")}
            </p>
          ) : (
            <ul className="space-y-2">
              {items.map((item, i) => (
                <li
                  key={item.id ?? i}
                  className="rounded-xl border border-black/5 bg-mist/40 px-4 py-3 text-sm text-ink"
                >
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs">
                    {typeof item === "string" ? item : JSON.stringify(item, null, 2)}
                  </pre>
                </li>
              ))}
            </ul>
          )}
          <AdminTechnicalDetails data={data} />
        </>
      ) : null}
    </div>
  );
}
