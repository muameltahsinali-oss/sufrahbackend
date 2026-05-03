"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { DataTable } from "../../../components/admin/DataTable";

export default function AdminAnalyticsPage() {
  const { t } = useI18n();
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getAnalyticsSummary({ from, to });
      setData(res?.data ?? null);
    } catch (e) {
      setError(e?.message || "Error");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load when filters applied
  }, []);

  const platform = data?.platform;
  const perClient = Array.isArray(data?.per_client) ? data.per_client : [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.analytics.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.analytics.subtitle")}</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-black/5 p-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-graphite">{t("admin.analytics.from")}</span>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="h-10 rounded-xl border border-black/10 px-3"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-graphite">{t("admin.analytics.to")}</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="h-10 rounded-xl border border-black/10 px-3"
          />
        </label>
        <button
          type="button"
          onClick={() => load()}
          className="h-10 rounded-xl bg-ink px-4 text-sm font-semibold text-white shadow-sm hover:opacity-95"
        >
          {t("admin.analytics.apply")}
        </button>
      </div>

      {meta?.data_source ? (
        <p className="text-xs text-graphite">
          {t("admin.analytics.dataSource")}: {meta.data_source}
        </p>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      {loading && !data ? <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p> : null}

      {data ? (
        <>
          <section className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-black/5 bg-mist/40 p-4">
              <p className="text-xs font-medium uppercase text-graphite">{t("admin.analytics.visits")}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{String(platform?.visits ?? 0)}</p>
            </div>
            <div className="rounded-2xl border border-black/5 bg-mist/40 p-4">
              <p className="text-xs font-medium uppercase text-graphite">{t("admin.analytics.qrScans")}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{String(platform?.qr_scans ?? 0)}</p>
            </div>
            <div className="rounded-2xl border border-black/5 bg-mist/40 p-4">
              <p className="text-xs font-medium uppercase text-graphite">{t("admin.analytics.orders")}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{String(platform?.orders_count ?? 0)}</p>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-ink">{t("admin.analytics.perClient")}</h2>
            <DataTable
              loading={loading}
              emptyLabel={t("admin.analytics.empty")}
              getRowKey={(r) => r.user_id}
              rows={perClient}
              columns={[
                { key: "name", header: t("admin.clients.col.name") },
                {
                  key: "orders_count",
                  header: t("admin.analytics.orders"),
                  cell: (r) => String(r.orders_count ?? 0),
                },
                {
                  key: "menus_count",
                  header: t("admin.clients.col.branches"),
                  cell: (r) => String(r.menus_count ?? 0),
                },
                {
                  key: "visits",
                  header: t("admin.analytics.visits"),
                  cell: (r) => String(r.visits ?? 0),
                },
                {
                  key: "qr_scans",
                  header: t("admin.analytics.qrScans"),
                  cell: (r) => String(r.qr_scans ?? 0),
                },
              ]}
            />
          </section>
        </>
      ) : null}
    </div>
  );
}
