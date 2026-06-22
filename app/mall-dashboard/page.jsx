"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { normalizeMallUsage } from "../../lib/mall/mallUsage";
import MallPageHeader from "../../components/mall-dashboard/MallPageHeader";
import MallKpiCard from "../../components/mall-dashboard/MallKpiCard";
import MallSetupChecklist from "../../components/mall-dashboard/MallSetupChecklist";
import MallAttentionAlerts from "../../components/mall-dashboard/MallAttentionAlerts";
import { cn } from "../../components/ui/cn";

function QuickActionIcon({ name }) {
  const common = { className: "h-5 w-5", fill: "none", viewBox: "0 0 24 24", "aria-hidden": true };
  if (name === "restaurant")
    return (
      <svg {...common}>
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  if (name === "categories")
    return (
      <svg {...common}>
        <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
        <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  if (name === "announcement")
    return (
      <svg {...common}>
        <path d="M18 8a4 4 0 0 0-8 0c0 7-3 9-3 9h14s-3-2-3-9" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  if (name === "analytics")
    return (
      <svg {...common}>
        <path d="M18 20V10M12 20V4M6 20v-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  return null;
}

export default function MallDashboardOverview() {
  const { t } = useI18n();
  const [overview, setOverview] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [settings, setSettings] = useState(null);
  const [usage, setUsage] = useState(null);
  const [categoryCount, setCategoryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      menuApi.getMallOverview(),
      menuApi.getMallAnalytics(),
      menuApi.getMallSettings(),
      menuApi.getMallUsage().catch(() => null),
      menuApi.getMallCategories().catch(() => ({ data: [] })),
    ])
      .then(([overviewRes, analyticsRes, settingsRes, usageRes, categoriesRes]) => {
        setOverview(overviewRes);
        setAnalytics(analyticsRes);
        setSettings(settingsRes?.mall || null);
        if (usageRes?.data) setUsage(normalizeMallUsage(usageRes.data));
        setCategoryCount(Array.isArray(categoriesRes?.data) ? categoriesRes.data.length : 0);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err?.message || t("mallDash.overview.loadError"));
        setLoading(false);
      });
  }, [t]);

  const mallName = overview?.mall?.name || settings?.name || "";
  const mallSlug = overview?.mall?.slug || settings?.slug || "";
  const publicUrl =
    typeof window !== "undefined" && mallSlug
      ? `${window.location.origin}/mall/${mallSlug}?source=qr`
      : mallSlug
        ? `/mall/${mallSlug}?source=qr`
        : "";

  const totalRestaurants = overview?.total_restaurants ?? 0;
  const activeRestaurants = overview?.active_restaurants ?? 0;
  const pendingInvitations = overview?.pending_invitations ?? 0;
  const suspendedRestaurants = overview?.suspended_restaurants ?? 0;
  const mallVisits = analytics?.metrics?.qr_visits ?? overview?.mall_qr_visits ?? 0;
  const discoveryClicks = analytics?.metrics?.discovery_clicks ?? 0;
  const activePct = totalRestaurants > 0 ? Math.round((activeRestaurants / totalRestaurants) * 100) : 0;

  const topRestaurants = useMemo(
    () => (analytics?.restaurants_performance || []).slice(0, 5),
    [analytics],
  );

  const trafficTrends = analytics?.traffic_trends || [];
  const maxVisits = trafficTrends.length > 0 ? Math.max(...trafficTrends.map((d) => d.visits), 1) : 1;

  const statusRows = [
    { key: "active", label: t("mallDash.overview.status.active"), count: activeRestaurants, color: "bg-emerald-500" },
    { key: "pending", label: t("mallDash.overview.status.pending"), count: pendingInvitations, color: "bg-amber-400" },
    { key: "suspended", label: t("mallDash.overview.status.suspended"), count: suspendedRestaurants, color: "bg-rose-500" },
  ];

  const quickActions = [
    {
      href: "/mall-dashboard/restaurants",
      label: t("mallDash.overview.action.addRestaurant"),
      desc: t("mallDash.overview.action.addRestaurantDesc"),
      icon: "restaurant",
    },
    {
      href: "/mall-dashboard/categories",
      label: t("mallDash.overview.action.categories"),
      desc: t("mallDash.overview.action.categoriesDesc"),
      icon: "categories",
    },
    {
      href: "/mall-dashboard/announcements",
      label: t("mallDash.overview.action.announcement"),
      desc: t("mallDash.overview.action.announcementDesc"),
      icon: "announcement",
    },
    {
      href: "/mall-dashboard/analytics",
      label: t("mallDash.overview.action.analytics"),
      desc: t("mallDash.overview.action.analyticsDesc"),
      icon: "analytics",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-black/5" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-black/5" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-800">
        <p className="font-semibold">{t("mallDash.overview.loadError")}</p>
        <p className="mt-1 text-rose-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-8">
      <MallPageHeader
        title={mallName ? `${t("mallDash.overview.welcome")}، ${mallName}` : t("mallDash.overview.welcome")}
        subtitle={t("mallDash.overview.subtitle")}
      />

      <MallAttentionAlerts
        pendingInvitations={pendingInvitations}
        suspendedRestaurants={suspendedRestaurants}
        usage={usage}
      />

      <MallSetupChecklist
        mall={settings}
        hasCategory={categoryCount > 0}
        hasActiveRestaurant={activeRestaurants > 0}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MallKpiCard label={t("mallDash.overview.kpi.totalRestaurants")} value={totalRestaurants} icon="restaurants" />
        <MallKpiCard
          label={t("mallDash.overview.kpi.active")}
          value={activeRestaurants}
          icon="active"
          trend="up"
          trendLabel={t("mallDash.overview.kpi.activePct").replace("{pct}", String(activePct))}
        />
        <MallKpiCard
          label={t("mallDash.overview.kpi.mallVisits")}
          value={mallVisits.toLocaleString()}
          icon="visits"
        />
        <MallKpiCard
          label={t("mallDash.overview.kpi.discoveryClicks")}
          value={discoveryClicks.toLocaleString()}
          icon="clicks"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-ink">{t("mallDash.overview.statusBreakdown")}</h2>
          <div className="space-y-3">
            {statusRows.map(({ key, label, count, color }) => {
              const pct = totalRestaurants > 0 ? Math.round((count / totalRestaurants) * 100) : 0;
              return (
                <div key={key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{label}</span>
                    <span className="tabular-nums text-graphite">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
                    <div className={cn("h-full rounded-full transition-all duration-700", color)} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">{t("mallDash.overview.topRestaurants")}</h2>
              <p className="mt-0.5 text-xs text-graphite">{t("mallDash.overview.topRestaurantsHint")}</p>
            </div>
            <Link href="/mall-dashboard/analytics" className="shrink-0 text-xs font-semibold text-brand hover:underline">
              {t("mallDash.overview.viewAllAnalytics")}
            </Link>
          </div>

          {topRestaurants.length === 0 ? (
            <p className="text-sm text-graphite">{t("mallDash.overview.noRestaurantData")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-black/8 text-xs text-graphite">
                    <th className="pb-2 text-start font-semibold">{t("mallDash.overview.col.restaurant")}</th>
                    <th className="pb-2 text-end font-semibold">{t("mallDash.overview.col.views")}</th>
                    <th className="pb-2 text-end font-semibold">{t("mallDash.overview.col.orders")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {topRestaurants.map((row) => (
                    <tr key={row.menu_id}>
                      <td className="py-2.5 font-medium text-ink">{row.name}</td>
                      <td className="py-2.5 text-end tabular-nums text-graphite">{row.views?.toLocaleString?.() ?? row.views}</td>
                      <td className="py-2.5 text-end tabular-nums text-graphite">{row.orders?.toLocaleString?.() ?? row.orders}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {trafficTrends.length > 0 ? (
        <section className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-ink">{t("mallDash.overview.trafficTrend")}</h2>
          <div className="flex items-end justify-between gap-2" style={{ minHeight: 120 }}>
            {trafficTrends.map((day) => (
              <div key={day.day} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[10px] font-semibold tabular-nums text-graphite">{day.visits}</span>
                <div className="flex w-full items-end justify-center" style={{ height: 80 }}>
                  <div
                    className="w-full max-w-[2rem] rounded-t-md bg-brand/80 transition-all"
                    style={{ height: `${Math.max(8, (day.visits / maxVisits) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-graphite">{day.day}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-ink">{t("mallDash.overview.quickActions")}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {quickActions.map(({ href, label, desc, icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex gap-3 rounded-xl border border-black/8 p-4 transition-all hover:border-brand/30 hover:bg-brand/5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <QuickActionIcon name={icon} />
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-ink group-hover:text-brand">{label}</span>
                <p className="mt-0.5 text-xs text-graphite">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {mallSlug ? (
        <section className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-ink">{t("mallDash.overview.qrTitle")}</h2>
          <p className="mt-1 text-xs text-graphite">{t("mallDash.overview.qrDesc")}</p>
          {publicUrl ? (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block truncate text-xs font-semibold text-brand hover:underline"
            >
              {publicUrl}
            </a>
          ) : null}
          <Link
            href="/mall-dashboard/qr"
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand/90"
          >
            {t("mallDash.overview.qrCta")}
          </Link>
        </section>
      ) : null}
    </div>
  );
}
