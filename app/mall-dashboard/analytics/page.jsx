"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { Button } from "../../../components/ui/Button";
import { downloadMallAnalyticsCsv } from "../../../components/mall/mallAnalyticsExport";

function MetricCard({ label, value, icon }) {
  return (
    <div className="rounded-2xl border border-black/8 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-graphite">{label}</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-ink">{value?.toLocaleString?.() ?? value ?? 0}</p>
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
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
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
          {[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-black/5" />)}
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

  const {
    metrics,
    popular_categories = [],
    traffic_trends = [],
    promotion_performance = null,
    restaurants_performance = [],
  } = data ?? {};
  const maxVisits = traffic_trends.length > 0 ? Math.max(...traffic_trends.map((t) => t.visits)) : 1;
  const maxCatViews = popular_categories.length > 0 ? Math.max(...popular_categories.map((c) => c.views)) : 1;

  return (
    <div className="max-w-5xl space-y-8" dir="rtl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">تحليلات المول</h1>
          <p className="mt-1 text-sm text-graphite">مقارنة أداء المطاعم والزيارات والعروض.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => downloadMallAnalyticsCsv(data, "mall-analytics")}
          disabled={!restaurants_performance.length}
        >
          تصدير CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label="مسح QR" value={metrics?.qr_visits} icon="📱" />
        <MetricCard label="مشاهدات المطاعم" value={metrics?.restaurant_views} icon="👁️" />
        <MetricCard label="نشاط الاكتشاف" value={metrics?.search_activity} icon="🔍" />
      </div>

      {promotion_performance ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MetricCard label="CTR المميز" value={`${promotion_performance.featured_ctr || 0}%`} icon="⭐" />
          <MetricCard label="CTR الممول" value={`${promotion_performance.sponsored_ctr || 0}%`} icon="📣" />
        </div>
      ) : null}

      <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm overflow-x-auto">
        <h2 className="mb-4 text-sm font-semibold text-ink">مقارنة أداء المطاعم</h2>
        {restaurants_performance.length === 0 ? (
          <p className="text-sm text-graphite">لا توجد بيانات مطاعم بعد.</p>
        ) : (
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-black/5 text-graphite text-xs">
                <th className="py-2 text-right font-semibold">المطعم</th>
                <th className="py-2 text-right font-semibold">مشاهدات</th>
                <th className="py-2 text-right font-semibold">طلبات</th>
                <th className="py-2 text-right font-semibold">نقرات</th>
                <th className="py-2 text-right font-semibold">مميز</th>
                <th className="py-2 text-right font-semibold">ممول</th>
                <th className="py-2 text-right font-semibold">وزن المزاد</th>
              </tr>
            </thead>
            <tbody>
              {restaurants_performance.map((row) => (
                <tr key={row.menu_id} className="border-b border-black/5 last:border-0">
                  <td className="py-3 font-medium text-ink">{row.name}</td>
                  <td className="py-3 tabular-nums">{row.views?.toLocaleString() ?? 0}</td>
                  <td className="py-3 tabular-nums">{row.orders?.toLocaleString() ?? 0}</td>
                  <td className="py-3 tabular-nums">{row.discovery_clicks?.toLocaleString() ?? 0}</td>
                  <td className="py-3 tabular-nums">{row.featured_clicks ?? 0}</td>
                  <td className="py-3 tabular-nums">{row.sponsored_clicks ?? 0}</td>
                  <td className="py-3 tabular-nums">{row.sponsored_bid_weight ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-sm font-semibold text-ink">اتجاه الزيارات (هذا الأسبوع)</h2>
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
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-graphite">{trend.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-sm font-semibold text-ink">التصنيفات الشائعة</h2>
          <div className="space-y-4">
            {popular_categories.map((cat, idx) => {
              const widthPct = maxCatViews > 0 ? (cat.views / maxCatViews) * 100 : 0;
              return (
                <div key={idx}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{cat.name}</span>
                    <span className="tabular-nums text-graphite">{cat.views?.toLocaleString()} مطعم</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
                    <div className="h-full rounded-full bg-brand/60" style={{ width: `${widthPct}%` }} />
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
