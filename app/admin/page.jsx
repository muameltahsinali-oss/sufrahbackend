"use client";

import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../features/admin/admin.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { useAdminUxStore } from "../../store/adminUxStore";
import { KpiCard } from "../../components/admin/KpiCard";
import { AlertsList } from "../../components/admin/AlertsList";
import { QuickActions } from "../../components/admin/QuickActions";
import { PriorityFeed } from "../../components/admin/PriorityFeed";
import {
  normalizePriorityFeedFromApi,
  buildFallbackPriorityFeed,
  resolvePriorityFeedItems,
} from "../../lib/admin/priorityFeed";

function formatKpiValue(k, raw, locale) {
  if (k === "monthly_revenue") {
    const n = typeof raw === "number" ? raw : Number(raw);
    if (Number.isNaN(n)) return String(raw);
    return new Intl.NumberFormat(locale === "ar" ? "ar-IQ" : "en-US", {
      style: "currency",
      currency: "IQD",
      maximumFractionDigits: 2,
    }).format(n);
  }
  if (k === "growth_percent" || k === "total_clients" || k === "active_subscriptions" || k === "total_malls") {
    const n = typeof raw === "number" ? raw : Number(raw);
    if (Number.isNaN(n)) return String(raw);
    if (k === "growth_percent") return `${n.toFixed(1)}%`;
    return new Intl.NumberFormat(locale === "ar" ? "ar-SA" : "en-US").format(n);
  }
  return String(raw);
}

export default function AdminOverviewPage() {
  const { t, locale } = useI18n();
  const taskMode = useAdminUxStore((s) => s.taskMode);
  const [data, setData] = useState(null);
  const [priorityFeed, setPriorityFeed] = useState([]);
  const [error, setError] = useState("");
  const [feedLoading, setFeedLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setError("");
      setFeedLoading(true);
      try {
        const res = await adminApi.getStatsOverview();
        const overviewData = res?.data ?? null;
        if (cancelled) return;
        setData(overviewData);

        let apiFeed = normalizePriorityFeedFromApi(overviewData?.priority_feed);
        if (!apiFeed.length) {
          apiFeed = await buildFallbackPriorityFeed(adminApi);
        }
        if (cancelled) return;
        setPriorityFeed(resolvePriorityFeedItems(apiFeed, t));
      } catch (e) {
        if (!cancelled) setError(e?.message || "Error");
        try {
          const fb = await buildFallbackPriorityFeed(adminApi);
          if (!cancelled) setPriorityFeed(resolvePriorityFeedItems(fb, t));
        } catch {
          if (!cancelled) setPriorityFeed([]);
        }
      } finally {
        if (!cancelled) setFeedLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const kpis = Array.isArray(data?.kpis) ? data.kpis : [];

  const displayedFeed = useMemo(() => {
    if (!taskMode) return priorityFeed;
    return priorityFeed.filter((item) => item.urgency === "critical" || item.urgency === "high");
  }, [priorityFeed, taskMode]);

  const displayedAlerts = useMemo(() => {
    const alerts = Array.isArray(data?.alerts) ? data.alerts : [];
    if (!taskMode) return alerts;
    return alerts.filter((a) => a.severity !== "info");
  }, [data?.alerts, taskMode]);

  const urgencyLabel = (u) => {
    if (u === "critical") return t("admin.priority.urgency.critical");
    if (u === "high") return t("admin.priority.urgency.high");
    return t("admin.priority.urgency.medium");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.overview.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.overview.subtitle")}</p>
      </div>

      {taskMode ? (
        <div className="rounded-xl border border-amber-200/90 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 shadow-sm transition-opacity duration-300">
          {t("admin.taskMode.banner")}
        </div>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">{t("admin.overview.quickActions")}</h2>
        <QuickActions
          actions={[
            { href: "/admin/clients", label: t("admin.actions.addClient"), variant: "primary" },
            { href: "/admin/subscriptions/payments", label: t("admin.actions.recordPayment"), variant: "secondary" },
            { href: "/admin/subscriptions", label: t("admin.actions.activateSubscription"), variant: "secondary" },
          ]}
        />
      </section>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-medium">{t("admin.api.missing")}</p>
          <p className="mt-1 text-xs opacity-90">{error}</p>
        </div>
      ) : null}

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-ink">{t("admin.overview.priorityFeed")}</h2>
            <p className="mt-0.5 text-xs text-graphite">{t("admin.overview.priorityFeedHint")}</p>
          </div>
        </div>
        {feedLoading ? (
          <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p>
        ) : (
          <PriorityFeed
            items={displayedFeed}
            urgencyLabel={urgencyLabel}
            emptyTitle={t("admin.priority.empty.title")}
            emptyHint={t("admin.priority.empty.hint")}
          />
        )}
      </section>

      {!data && !error ? (
        <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p>
      ) : null}

      {data ? (
        <>
          {!taskMode ? (
            <section className="space-y-3 transition-opacity duration-300">
              <h2 className="text-sm font-semibold text-ink">{t("admin.overview.kpis")}</h2>
              {kpis.length === 0 ? (
                <p className="rounded-xl border border-dashed border-black/15 bg-mist/30 px-4 py-6 text-sm text-graphite">
                  {t("admin.overview.kpisEmpty")}
                </p>
              ) : null}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {kpis.map((kpi) => (
                  <KpiCard
                    key={kpi.key}
                    label={kpi.label || (kpi.key ? t(`admin.kpi.${kpi.key}`, {}) : "")}
                    value={formatKpiValue(kpi.key, kpi.value, locale)}
                    trend={kpi.trend ?? null}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-ink">{t("admin.overview.alerts")}</h2>
            <AlertsList
              alerts={displayedAlerts}
              emptyTitle={t("admin.alerts.empty.title")}
              emptyHint={t("admin.alerts.empty.hint")}
            />
          </section>
        </>
      ) : null}
    </div>
  );
}
