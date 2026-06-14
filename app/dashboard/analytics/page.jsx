"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { isEntitled } from "../../../lib/permissions";
import { canConsumeAiQuota } from "../../../lib/saas/aiQuotas";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Skeleton } from "../../../components/ui/Skeleton";
import { Button } from "../../../components/ui/Button";
import { cn } from "../../../components/ui/cn";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { isAuthenticated } from "../../../lib/auth";
import { AlertTriangle, TrendingUp, TrendingDown, CheckCircle, Sparkles, AlertCircle, ShoppingCart } from "lucide-react";

// Components
function Stat({ label, value, sub, icon }) {
  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-gradient-to-b from-white to-zinc-50/50 p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-zinc-500">
        {icon}
        {label}
      </div>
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

function SmartAlert({ alert, t }) {
  const isWarning = alert.type === "warning";
  const Icon = isWarning ? AlertTriangle : CheckCircle;
  const colorClasses = isWarning ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-emerald-50 border-emerald-200 text-emerald-800";
  
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${colorClasses}`}>
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-sm">{alert.category}</p>
        <p className="text-sm mt-0.5 opacity-90">{alert.message}</p>
      </div>
    </div>
  );
}

// Charts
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
            <div className="absolute -top-8 hidden rounded bg-zinc-900 px-2 py-1 text-xs text-white group-hover:block z-10 whitespace-nowrap">
              {d[labelKey]}: {val}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HorizontalBarList({ data, max, valueKey, labelKey, valueRender, extraKey }) {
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
            <div className="relative z-10 text-sm font-semibold text-zinc-700 flex gap-4">
              {extraKey && <span className="opacity-60">{d[extraKey]}</span>}
              <span>{valueRender ? valueRender(val) : val}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Main Page Component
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
  const [activeTab, setActiveTab] = useState("overview");

  // AI Insights State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState(null);
  const [aiError, setAiError] = useState("");

  const entitled = isEntitled(planUser);
  const aiInsightQuota = canConsumeAiQuota(planUser, "ai_insight");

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

  const fetchAnalytics = useCallback(async () => {
    if (!isAuthenticated() || !entitled || !activeMenu?.id) return;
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
  }, [activeMenu?.id, entitled, t]);

  async function fetchAiInsights() {
    if (!activeMenu?.id || !aiInsightQuota.allowed) return;
    setAiLoading(true);
    setAiError("");
    try {
      const json = await menuApi.getAiInsights(activeMenu.id, 30, locale);
      setAiData(json?.data ?? null);
    } catch (e) {
      console.error(e);
      setAiError(e?.message || "Could not generate AI insights at this time.");
    } finally {
      setAiLoading(false);
    }
  }

  useEffect(() => {
    if (activeMenu?.id && entitled) fetchAnalytics();
  }, [activeMenu?.id, entitled, fetchAnalytics]);

  if (!planHydrated) return <Skeleton className="h-40 w-full" />;

  if (!entitled) {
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

  const tabs = [
    { id: "overview", label: t("analytics.v3.overview") || "Overview" },
    { id: "ai", label: t("analytics.v3.aiInsights") || "AI Insights" },
    { id: "revenue", label: t("analytics.v3.revenueLost") || "Revenue & Lost" },
    { id: "products", label: t("analytics.v3.productsCategories") || "Products" },
    { id: "customers", label: t("analytics.v3.customersQr") || "Customers & QR" },
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">{t("analytics.v3.businessIntelligence") || "Business Intelligence"}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {t("analytics.v3.advancedAnalyticsFor") || "Advanced analytics for"} {activeMenu?.name || "your menu"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={fetchAnalytics} disabled={loading || !activeMenu?.id}>
            {t("common.refresh")}
          </Button>
        </div>
      </div>

      {/* TABS */}
      <div className="flex space-x-1 overflow-x-auto rounded-xl bg-zinc-100 p-1 rtl:space-x-reverse scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-all focus:outline-none",
              activeTab === tab.id
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900"
            )}
          >
            {tab.id === "ai" && <Sparkles className="inline-block w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 text-indigo-500" />}
            {tab.label}
          </button>
        ))}
      </div>

      {error && <div className="rounded-xl bg-red-50 p-4 text-red-600">{error}</div>}
      
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6">
          <Skeleton className="h-32" /><Skeleton className="h-32" />
          <Skeleton className="h-32" /><Skeleton className="h-32" />
        </div>
      ) : data ? (
        <div className="mt-6">

          {/* TAB: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              {data.smart_alerts?.length > 0 && (
                <section>
                  <SectionTitle title={t("analytics.v3.smartAlerts") || "Smart Alerts"} />
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.smart_alerts.map((alert, i) => (
                      <SmartAlert key={i} alert={alert} t={t} />
                    ))}
                  </div>
                </section>
              )}

              <section>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Stat label={t("analytics.v3.ordersToday") || "Orders Today"} value={data.kpi.orders_today} />
                  <Stat label={t("analytics.v3.revenueToday") || "Revenue Today"} value={formatMoney(data.kpi.revenue_today)} />
                  <Stat label={t("analytics.v3.conversionRate") || "Conversion Rate"} value={`${data.kpi.conversion_rate}%`} sub={t("analytics.v3.ordersDivMenuViews") || "Orders ÷ Menu Views"} />
                  <Stat label={t("analytics.v3.avgOrderValue") || "Avg. Order Value"} value={formatMoney(data.kpi.average_order_value)} />
                </div>
              </section>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="shadow-sm border-indigo-100">
                  <CardHeader className="border-b border-zinc-100 bg-indigo-50/30 pb-4">
                    <div className="flex items-center justify-between">
                      <SectionTitle title={t("analytics.v3.liveActivity") || "Live Activity"} />
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 max-h-[300px] overflow-y-auto">
                    <div className="space-y-4">
                      {data.live_activity.length === 0 && <p className="text-sm text-zinc-500">{t("analytics.v3.noRecentActivity") || "No recent activity."}</p>}
                      {data.live_activity.map((act, i) => (
                        <div key={i} className="flex gap-3 text-sm">
                          <div className="mt-0.5">{act.type === 'order' ? '🛒' : '⚡'}</div>
                          <div>
                            <div className="font-medium text-zinc-900">{act.desc}</div>
                            <div className="text-xs text-zinc-500">{new Date(act.time).toLocaleTimeString()}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm">
                  <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                    <SectionTitle title={t("analytics.v3.trafficAndFunnel") || "Traffic & Funnel"} desc={t("analytics.v3.customerDropOffAnalysis") || "Customer drop-off analysis"} />
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="relative space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium text-zinc-700">{t("analytics.v3.menuViews") || "Menu Views"}</div>
                        <div className="text-lg font-bold">{data.funnel.menu_views}</div>
                      </div>
                      <div className="flex items-center justify-between ml-4 border-l-2 border-indigo-300 pl-4">
                        <div className="text-sm font-medium text-zinc-700">{t("analytics.v3.productViews") || "Product Views"}</div>
                        <div className="text-lg font-bold">{data.funnel.product_views}</div>
                      </div>
                      <div className="flex items-center justify-between ml-6 border-l-2 border-indigo-400 pl-4">
                        <div className="text-sm font-medium text-zinc-700">{t("analytics.v3.addToCart") || "Add to Cart"}</div>
                        <div className="text-lg font-bold">{data.funnel.add_to_carts}</div>
                      </div>
                      <div className="flex items-center justify-between ml-8 border-l-2 border-emerald-500 pl-4 text-emerald-700">
                        <div className="text-sm font-bold">{t("analytics.v3.ordersCompleted") || "Orders Completed"}</div>
                        <div className="text-xl font-black">{data.funnel.orders}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* TAB: AI INSIGHTS */}
          {activeTab === "ai" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <Card className="shadow-sm border-indigo-200 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Sparkles className="w-6 h-6" /> 
                    {t("analytics.v3.aiInsights") || "Gemini AI Insights"}
                  </h2>
                  <p className="opacity-90 mt-2">
                    {locale === "ar"
                      ? "تقرير ملخّص بالذكاء الاصطناعي — باقي التحليلات (مخططات وطلبات) متاحة بدون حد."
                      : "AI summary report — standard charts and metrics stay unlimited."}
                  </p>
                  <p className="mt-3 text-sm font-medium text-indigo-100">
                    {locale === "ar"
                      ? `الحصة الشهرية: ${aiInsightQuota.used}/${aiInsightQuota.limit} تقارير`
                      : `Monthly quota: ${aiInsightQuota.used}/${aiInsightQuota.limit} reports`}
                  </p>
                </div>
                <CardContent className="p-6">
                  {!aiInsightQuota.allowed ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center">
                      <p className="text-sm font-semibold text-amber-900">
                        {locale === "ar"
                          ? "استنفدت تقارير AI لهذا الشهر. باقي التحليلات ما زالت متاحة في التبويبات الأخرى."
                          : "You have used all AI reports for this month. Other analytics tabs remain available."}
                      </p>
                      <Button className="mt-4" onClick={() => router.push("/dashboard/billing")}>
                        {t("analytics.viewPlans")}
                      </Button>
                    </div>
                  ) : null}
                  {!aiData && !aiLoading && !aiError && aiInsightQuota.allowed && (
                    <div className="text-center py-10">
                      <Button onClick={fetchAiInsights} className="bg-indigo-600 hover:bg-indigo-700">
                        <Sparkles className="w-4 h-4 mr-2" />
                        {t("analytics.v3.generateInsights") || "Generate AI Insights"}
                      </Button>
                    </div>
                  )}
                  {aiError && (
                    <div className="rounded-xl bg-red-50 p-6 text-center border border-red-200">
                      <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
                      <p className="text-red-700 font-semibold mb-2">{t("analytics.v3.aiGenerationFailed") || "AI Generation Failed"}</p>
                      <p className="text-sm text-red-600 mb-4">{aiError}</p>
                      <Button variant="outline" onClick={fetchAiInsights}>
                        {t("analytics.v3.tryAgain") || "Try Again"}
                      </Button>
                    </div>
                  )}
                  {aiLoading && (
                    <div className="text-center py-10 space-y-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                      <p className="text-zinc-500">{t("analytics.v3.generating") || "Analyzing millions of data points..."}</p>
                    </div>
                  )}
                  {aiData && (
                    <div className="space-y-8">
                      <div>
                        <h3 className="text-lg font-bold text-zinc-900 mb-2">{t("analytics.v3.weeklySummary") || "Weekly Summary"}</h3>
                        <p className="text-zinc-700 leading-relaxed bg-indigo-50 p-4 rounded-xl border border-indigo-100">{aiData.weekly_summary}</p>
                      </div>
                      
                      <div className="grid gap-6 md:grid-cols-2">
                        <div>
                          <h3 className="text-lg font-bold text-emerald-800 mb-3 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5" />
                            {t("analytics.v3.opportunities") || "Opportunities"}
                          </h3>
                          <div className="space-y-3">
                            {aiData.opportunities?.map((opp, i) => (
                              <div key={i} className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg">
                                <strong className="block text-emerald-900">{opp.title}</strong>
                                <span className="text-sm text-emerald-700">{opp.description}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-amber-800 mb-3 flex items-center gap-2">
                            <AlertCircle className="w-5 h-5" />
                            {t("analytics.v3.risks") || "Risks & Friction"}
                          </h3>
                          <div className="space-y-3">
                            {aiData.risks?.map((risk, i) => (
                              <div key={i} className="bg-amber-50 border border-amber-100 p-3 rounded-lg">
                                <strong className="block text-amber-900">{risk.title}</strong>
                                <span className="text-sm text-amber-700">{risk.description}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-zinc-900 mb-3">{t("analytics.v3.recommendations") || "Recommendations"}</h3>
                        <ul className="space-y-2">
                          {aiData.recommendations?.map((rec, i) => (
                            <li key={i} className="flex gap-2 text-zinc-700">
                              <CheckCircle className="w-5 h-5 text-indigo-500 shrink-0" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB: REVENUE & LOST */}
          {activeTab === "revenue" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat label={t("analytics.v3.totalRevenue30d") || "Total Revenue (30d)"} value={formatMoney(data.kpi.total_revenue)} />
                <Stat 
                  label={t("analytics.v3.abandonedCarts") || "Abandoned Carts"} 
                  value={data.lost_revenue.abandoned_carts} 
                  icon={<ShoppingCart className="w-4 h-4" />}
                />
                <Stat 
                  label={t("analytics.v3.potentialLoss") || "Potential Revenue Lost"} 
                  value={formatMoney(data.lost_revenue.total_potential_loss)} 
                  sub={`${t("analytics.v3.avgCart") || "Avg cart:"} ${formatMoney(data.lost_revenue.average_cart_value)}`}
                />
              </div>

              <Card className="shadow-sm">
                <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                  <SectionTitle title={t("analytics.v3.revenueTrend") || "Revenue Trend"} desc={t("analytics.v3.last30Days") || "Last 30 days"} />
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
          )}

          {/* TAB: PRODUCTS */}
          {activeTab === "products" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              
              {data.opportunities?.length > 0 && (
                <Card className="shadow-sm border-indigo-200">
                  <CardHeader className="border-b border-zinc-100 bg-indigo-50/50 pb-4">
                    <SectionTitle title={t("analytics.v3.productOpportunityDetector") || "Product Opportunity Detector"} desc={t("analytics.v3.aiDetectedPatterns") || "AI-detected patterns based on funnel data"} />
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    {data.opportunities.map((opp, i) => (
                      <div key={i} className="flex justify-between items-center p-3 rounded-lg border border-zinc-100 bg-white">
                        <div>
                          <p className="font-semibold text-zinc-900">{opp.name}</p>
                          <p className="text-xs text-zinc-500">
                            {opp.type === 'high_view_low_order' && (t("analytics.v3.highViewLowOrder") || "High Views / Low Orders")}
                            {opp.type === 'high_cart_low_order' && (t("analytics.v3.highCartLowOrder") || "High Cart Adds / Low Checkout")}
                            {opp.type === 'hidden_winner' && (t("analytics.v3.hiddenWinner") || "Hidden Winner")}
                          </p>
                        </div>
                        <div className="text-right text-sm text-zinc-600">
                          {opp.views !== undefined && <div>{t("analytics.v3.viewsLabel") || "Views:"} {opp.views}</div>}
                          {opp.carts !== undefined && <div>{t("analytics.v3.cartAddsLabel") || "Cart Adds:"} {opp.carts}</div>}
                          <div className="font-semibold text-indigo-600">{t("analytics.v3.ordersLabel") || "Orders:"} {opp.orders}</div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="shadow-sm">
                  <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                    <h3 className="font-semibold text-zinc-900">{t("analytics.v3.highestRevenue") || "Highest Revenue"}</h3>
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
                    <h3 className="font-semibold text-zinc-900">{t("analytics.v3.revenueByCategory") || "Revenue by Category"}</h3>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <HorizontalBarList 
                      data={data.revenue.by_category} 
                      labelKey="name" 
                      valueKey="value" 
                      valueRender={formatMoney} 
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* TAB: CUSTOMERS & QR */}
          {activeTab === "customers" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => router.push("/dashboard/customers")}>
                  {t("analytics.v3.viewCustomerDirectory") || "View Full Customer Directory"}
                </Button>
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="shadow-sm">
                  <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                    <SectionTitle title={t("analytics.v3.qrAnalytics") || "QR Analytics"} desc={t("analytics.v3.scanActivity") || "Scan activity"} />
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="mb-6 flex items-center justify-between rounded-xl bg-zinc-50 p-4">
                      <span className="text-zinc-600">{t("analytics.v3.totalScans") || "Total Scans"}</span>
                      <span className="text-2xl font-bold">{data.qr_analytics.total_scans}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-zinc-900 mb-3">{t("analytics.v3.sources") || "Sources"}</h4>
                    <HorizontalBarList 
                      data={data.qr_analytics.sources} 
                      labelKey="source" 
                      valueKey="count" 
                    />
                  </CardContent>
                </Card>

                <Card className="shadow-sm">
                  <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                    <SectionTitle title={t("analytics.v3.ratingsAndReviews") || "Ratings & Reviews"} desc={`${t("analytics.v3.averageLabel") || "Average:"} ${data.ratings.restaurant_avg}`} />
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-zinc-50 p-3 rounded-xl">
                        <span className="text-sm font-medium text-zinc-600">{t("analytics.v3.totalReviews") || "Total Reviews"}</span>
                        <span className="font-bold">{data.ratings.total}</span>
                      </div>
                      <div className="space-y-2 mt-4">
                        <h4 className="text-xs font-semibold uppercase text-zinc-500">{t("analytics.v3.recentReviews") || "Recent Reviews"}</h4>
                        {data.ratings.recent.length === 0 && <p className="text-sm text-zinc-400">{t("analytics.v3.noReviewsYet") || "No reviews yet."}</p>}
                        {data.ratings.recent.map((r, i) => (
                          <div key={i} className="text-sm border-l-2 border-amber-400 pl-3 py-1">
                            <div className="flex items-center gap-1 mb-1">
                              <span className="font-semibold text-zinc-900">{r.restaurant_rating} / 5</span>
                              <span className="text-xs text-zinc-400">{new Date(r.created_at).toLocaleDateString()}</span>
                            </div>
                            <p className="text-zinc-600 italic line-clamp-2">&quot;{r.comment}&quot;</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

        </div>
      ) : null}
    </div>
  );
}
