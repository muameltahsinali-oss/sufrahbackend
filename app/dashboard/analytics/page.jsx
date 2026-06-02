"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { canAccessFeature } from "../../../lib/permissions";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Skeleton } from "../../../components/ui/Skeleton";
import { Button } from "../../../components/ui/Button";
import { cn } from "../../../components/ui/cn";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { isAuthenticated } from "../../../lib/auth";

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-gradient-to-b from-white to-zinc-50/50 p-5 shadow-sm transition-all hover:shadow-md">
      <div className="text-xs font-medium tracking-wide text-zinc-500">{label}</div>
      <div className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">{value}</div>
      {sub && <div className="mt-1 text-xs font-medium text-emerald-600">{sub}</div>}
    </div>
  );
}

function SectionTitle({ title, desc }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-bold tracking-tight text-zinc-900">{title}</h2>
      {desc && <p className="text-sm text-zinc-500">{desc}</p>}
    </div>
  );
}

function SimpleBarChart({ data, max, valueKey, labelKey, height = 100 }) {
  if (!data || data.length === 0) return <div className="text-sm text-zinc-500">No data</div>;
  const highest = max || Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));
  
  return (
    <div className="flex h-full items-end gap-2" style={{ height: `${height}px` }}>
      {data.map((d, i) => {
        const val = Number(d[valueKey] || 0);
        const h = Math.round((val / highest) * (height - 20));
        return (
          <div key={i} className="group relative flex flex-1 flex-col items-center justify-end gap-2">
            <div
              className={cn("w-full rounded-t-md bg-zinc-800 transition-all group-hover:bg-indigo-600")}
              style={{ height: `${Math.max(4, h)}px` }}
            />
            <div className="truncate text-[10px] text-zinc-500 max-w-full" title={String(d[labelKey])}>
              {String(d[labelKey]).slice(0, 5)}
            </div>
            {/* Tooltip */}
            <div className="absolute -top-8 hidden rounded bg-zinc-900 px-2 py-1 text-xs text-white group-hover:block z-10 whitespace-nowrap">
              {d[labelKey]}: {val}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HorizontalBarList({ data, max, valueKey, labelKey, valueRender }) {
  if (!data || data.length === 0) return <div className="text-sm text-zinc-500">No data</div>;
  const highest = max || Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));

  return (
    <div className="space-y-3">
      {data.map((d, i) => {
        const val = Number(d[valueKey] || 0);
        const pct = Math.round((val / highest) * 100);
        return (
          <div key={i} className="relative flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2">
            <div className="absolute inset-y-0 left-0 rounded-xl bg-indigo-100/50" style={{ width: `${pct}%` }} />
            <div className="relative z-10 truncate text-sm font-medium text-zinc-900">{d[labelKey]}</div>
            <div className="relative z-10 text-sm font-semibold text-zinc-700">
              {valueRender ? valueRender(val) : val}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const planHydrated = useUserPlanStore((s) => s.hydrated);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const planUser = useUserPlanStore((s) => s.user);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  const analyticsAllowed = canAccessFeature(planUser, "analytics").allowed;

  const currency = useMemo(
    () =>
      normalizeMenuSettings(
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
      ).currency,
    [activeMenu?.settings],
  );

  const formatMoney = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  useEffect(() => {
    hydrate();
    hydratePlan();
  }, [hydrate, hydratePlan]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  async function fetchAnalytics() {
    if (!isAuthenticated()) return;
    if (!analyticsAllowed) return;
    if (!activeMenu?.id) return;
    setLoading(true);
    setError("");
    try {
      const json = await menuApi.getAnalytics(activeMenu.id, 30);
      setData(json?.data ?? null);
    } catch (e) {
      setError(e?.message || t("analytics.err.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeMenu?.id && analyticsAllowed) fetchAnalytics();
  }, [activeMenu?.id, analyticsAllowed]);

  if (!planHydrated) return <Skeleton className="h-40 w-full" />;

  if (!analyticsAllowed) {
    return (
      <div className="space-y-6">
        <h1 className="text-xl font-bold">{t("analytics.title")}</h1>
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <h2 className="text-lg font-semibold">{t("analytics.upgradeCardTitle")}</h2>
            <p className="mt-2 text-zinc-600">{t("analytics.upgradeCardDesc")}</p>
            <Button className="mt-4" onClick={() => router.push("/dashboard/billing")}>
              {t("analytics.viewPlans")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Business Intelligence</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Advanced analytics for {activeMenu?.name || "your menu"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/dashboard/customers")}>
            Customer Segments
          </Button>
          <Button variant="secondary" onClick={fetchAnalytics} disabled={loading || !activeMenu?.id}>
            {t("common.refresh")}
          </Button>
        </div>
      </div>

      {error && <div className="rounded-xl bg-red-50 p-4 text-red-600">{error}</div>}
      
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32" /><Skeleton className="h-32" />
          <Skeleton className="h-32" /><Skeleton className="h-32" />
        </div>
      ) : data ? (
        <>
          {/* EXECUTIVE DASHBOARD */}
          <section>
            <SectionTitle title="Executive Dashboard" desc="Today's performance at a glance" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Stat label="Orders Today" value={data.kpi.orders_today} />
              <Stat label="Revenue Today" value={formatMoney(data.kpi.revenue_today)} />
              <Stat label="Conversion Rate" value={`${data.kpi.conversion_rate}%`} sub="Orders ÷ Menu Views" />
              <Stat label="Avg. Order Value" value={formatMoney(data.kpi.average_order_value)} />
              <Stat label="Returning Rate" value={`${data.kpi.returning_customer_rate}%`} />
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* FUNNEL */}
            <Card className="lg:col-span-1 shadow-sm">
              <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                <SectionTitle title="Traffic & Funnel" desc="Customer drop-off analysis" />
              </CardHeader>
              <CardContent className="pt-6">
                <div className="relative space-y-6">
                  {/* Funnel Steps */}
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-zinc-700">QR Scans</div>
                    <div className="text-lg font-bold">{data.funnel.qr_scans}</div>
                  </div>
                  <div className="flex items-center justify-between ml-2 border-l-2 border-indigo-200 pl-4">
                    <div className="text-sm font-medium text-zinc-700">Menu Views</div>
                    <div className="text-lg font-bold">{data.funnel.menu_views}</div>
                  </div>
                  <div className="flex items-center justify-between ml-4 border-l-2 border-indigo-300 pl-4">
                    <div className="text-sm font-medium text-zinc-700">Product Views</div>
                    <div className="text-lg font-bold">{data.funnel.product_views}</div>
                  </div>
                  <div className="flex items-center justify-between ml-6 border-l-2 border-indigo-400 pl-4">
                    <div className="text-sm font-medium text-zinc-700">Add to Cart</div>
                    <div className="text-lg font-bold">{data.funnel.add_to_carts}</div>
                  </div>
                  <div className="flex items-center justify-between ml-8 border-l-2 border-indigo-600 pl-4 text-indigo-700">
                    <div className="text-sm font-bold">Orders Completed</div>
                    <div className="text-xl font-black">{data.funnel.orders}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* REVENUE TRENDS */}
            <Card className="lg:col-span-2 shadow-sm">
              <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                <SectionTitle title="Revenue Trend" desc="Last 30 days" />
              </CardHeader>
              <CardContent className="pt-8">
                <SimpleBarChart 
                  data={data.revenue.daily.slice(-30)} 
                  labelKey="day" 
                  valueKey="revenue_sum" 
                  height={220} 
                />
              </CardContent>
            </Card>
          </div>

          {/* PRODUCT ANALYTICS */}
          <section>
            <SectionTitle title="Product Analytics" desc="Identify your best and worst performers" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="shadow-sm">
                <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                  <h3 className="font-semibold text-zinc-900">Highest Revenue</h3>
                </CardHeader>
                <CardContent className="pt-4">
                  <HorizontalBarList 
                    data={data.revenue.by_product} 
                    labelKey="name" 
                    valueKey="value" 
                    valueRender={formatMoney} 
                  />
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                  <h3 className="font-semibold text-zinc-900">Best Selling (Qty)</h3>
                </CardHeader>
                <CardContent className="pt-4">
                  <HorizontalBarList 
                    data={data.products.best_selling} 
                    labelKey="name" 
                    valueKey="qty" 
                  />
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                  <h3 className="font-semibold text-zinc-900">Most Viewed</h3>
                </CardHeader>
                <CardContent className="pt-4">
                  <HorizontalBarList 
                    data={data.products.most_viewed} 
                    labelKey="name" 
                    valueKey="views" 
                  />
                </CardContent>
              </Card>
            </div>
          </section>

          {/* TIME & RATINGS & LIVE FEED */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="shadow-sm">
              <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                <SectionTitle title="Peak Hours" desc="Orders by time of day" />
              </CardHeader>
              <CardContent className="pt-8">
                 <SimpleBarChart 
                  data={data.time.by_hour} 
                  labelKey="label" 
                  valueKey="value" 
                  height={150} 
                />
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                <SectionTitle title="Ratings & Reviews" desc="Average: {data.ratings.restaurant_avg}" />
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-zinc-50 p-3 rounded-xl">
                    <span className="text-sm font-medium text-zinc-600">Total Reviews</span>
                    <span className="font-bold">{data.ratings.total}</span>
                  </div>
                  <div className="space-y-2 mt-4">
                    <h4 className="text-xs font-semibold uppercase text-zinc-500">Recent Reviews</h4>
                    {data.ratings.recent.length === 0 && <p className="text-sm text-zinc-400">No reviews yet.</p>}
                    {data.ratings.recent.map((r, i) => (
                      <div key={i} className="text-sm border-l-2 border-amber-400 pl-3 py-1">
                        <div className="flex items-center gap-1 mb-1">
                          <span className="font-semibold text-zinc-900">{r.restaurant_rating} / 5</span>
                          <span className="text-xs text-zinc-400">{new Date(r.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-zinc-600 italic line-clamp-2">"{r.feedback}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-indigo-100">
              <CardHeader className="border-b border-zinc-100 bg-indigo-50/30 pb-4">
                <div className="flex items-center justify-between">
                  <SectionTitle title="Live Activity" />
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4 max-h-[300px] overflow-y-auto">
                <div className="space-y-4">
                  {data.live_activity.length === 0 && <p className="text-sm text-zinc-500">No recent activity.</p>}
                  {data.live_activity.map((act, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <div className="mt-0.5">
                        {act.type === 'order' ? '🛒' : '⚡'}
                      </div>
                      <div>
                        <div className="font-medium text-zinc-900">{act.desc}</div>
                        <div className="text-xs text-zinc-500">{new Date(act.time).toLocaleTimeString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
