"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";

function MetricCard({ label, value, icon, color = "brand" }) {
  return (
    <div className="rounded-2xl border border-black/8 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-graphite">{label}</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-ink">{value?.toLocaleString() ?? 0}</p>
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  );
}

export default function MallAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    menuApi.getMallAnalytics()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err?.message || "Failed to load analytics.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-black/5" />
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-28 animate-pulse rounded-2xl bg-black/5" />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-800">
        <p className="font-semibold">Unable to load analytics</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  const { metrics, popular_categories = [], traffic_trends = [], promotion_performance = null } = data ?? {};
  const maxVisits = traffic_trends.length > 0 ? Math.max(...traffic_trends.map(t => t.visits)) : 1;
  const maxCatViews = popular_categories.length > 0 ? Math.max(...popular_categories.map(c => c.views)) : 1;

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">Mall Analytics</h1>
        <p className="mt-1 text-sm text-graphite">Traffic and engagement metrics for your mall.</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label="QR Scans" value={metrics?.qr_visits} icon="📱" />
        <MetricCard label="Restaurant Views" value={metrics?.restaurant_views} icon="👁️" />
        <MetricCard label="Discovery Clicks" value={metrics?.search_activity} icon="🔍" />
      </div>

      {promotion_performance ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MetricCard label="Featured CTR" value={`${promotion_performance.featured_ctr || 0}%`} icon="⭐" />
          <MetricCard label="Sponsored CTR" value={`${promotion_performance.sponsored_ctr || 0}%`} icon="📣" />
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Traffic Trends */}
        <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-sm font-semibold text-ink">Traffic Trends (This Week)</h2>
          <div className="flex h-40 items-end justify-between gap-1.5">
            {traffic_trends.map((trend, idx) => {
              const heightPct = maxVisits > 0 ? (trend.visits / maxVisits) * 100 : 0;
              return (
                <div key={idx} className="group flex flex-1 flex-col items-center gap-1.5">
                  <div className="relative w-full">
                    <div
                      className="w-full rounded-t-lg bg-brand/20 transition-all duration-300 group-hover:bg-brand/40"
                      style={{ height: `${Math.max(heightPct * 1.4, 4)}px` }}
                    />
                    <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {trend.visits}
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-graphite">{trend.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Popular Categories */}
        <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-sm font-semibold text-ink">Popular Categories</h2>
          <div className="space-y-4">
            {popular_categories.map((cat, idx) => {
              const widthPct = maxCatViews > 0 ? (cat.views / maxCatViews) * 100 : 0;
              return (
                <div key={idx}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{cat.name}</span>
                    <span className="tabular-nums text-graphite">{cat.views?.toLocaleString()} views</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
                    <div
                      className="h-full rounded-full bg-brand/60 transition-all duration-700"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
