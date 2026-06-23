"use client";

import { useEffect, useState, useCallback } from "react";
import { Sparkles, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { useMenuContext } from "../../store/menuContext";
import { menuApi } from "../../features/menu/menu.api";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../../components/ui/Button";
import TenantMallContextPanel from "../../components/tenant-dashboard/TenantMallContextPanel";

function StatCard({ label, value }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-6">
        <div className="text-sm font-medium text-zinc-500">{label}</div>
        <div className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900">{value}</div>
      </CardContent>
    </Card>
  );
}

export default function TenantOverviewPage() {
  const { t, lang, dir } = useI18n();
  const isAr = lang === "ar";

  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [itemsCount, setItemsCount] = useState(0);
  const [staffCount, setStaffCount] = useState(0);
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const fetchAiInsights = useCallback(async () => {
    if (!activeMenu?.id) return;
    setAiLoading(true);
    setAiError("");
    try {
      const json = await menuApi.getAiInsights(activeMenu.id, 30, isAr ? "ar" : "en");
      setAiData(json?.data || json);
    } catch (err) {
      setAiError(err?.message || t("tenant.overview.aiError"));
    } finally {
      setAiLoading(false);
    }
  }, [activeMenu?.id, isAr, t]);

  useEffect(() => {
    if (!hydrated || !activeMenu?.id) return;

    let isMounted = true;
    const fetchOverview = async () => {
      setLoading(true);
      setError(null);
      try {
        const [statsRes, itemsRes, cashiersRes] = await Promise.all([
          menuApi.getAnalytics(activeMenu.id).catch(() => ({ data: {} })),
          menuApi.getItems(activeMenu.id).catch(() => ({ data: [] })),
          menuApi.getCashiers().catch(() => ({ data: [] })),
        ]);

        if (isMounted) {
          setAnalytics(statsRes?.data || {});
          const arr = Array.isArray(itemsRes?.data) ? itemsRes.data : [];
          setItemsCount(arr.length);
          const cashiers = Array.isArray(cashiersRes?.data) ? cashiersRes.data : [];
          setStaffCount(cashiers.length);
        }
      } catch (err) {
        if (isMounted) setError(err?.message || t("tenant.overview.loadError"));
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOverview();
    return () => {
      isMounted = false;
    };
  }, [hydrated, activeMenu?.id, t]);

  if (!hydrated) return null;

  const menuViews = analytics?.funnel?.menu_views ?? 0;
  const qrScans = analytics?.funnel?.qr_scans ?? 0;

  let mostViewed = [];
  if (analytics?.products?.most_viewed && Array.isArray(analytics.products.most_viewed)) {
    mostViewed = analytics.products.most_viewed;
  }

  return (
    <div className="space-y-6" dir={dir}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight text-zinc-900">{t("tenant.overview.title")}</h1>
          {activeMenu?.name ? (
            <p className="mt-1 text-sm text-zinc-600">{t("tenant.overview.restaurant", { name: activeMenu.name })}</p>
          ) : null}
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      <TenantMallContextPanel menu={activeMenu} itemsCount={itemsCount} staffCount={staffCount} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </>
        ) : (
          <>
            <StatCard label={t("tenant.overview.menuViews")} value={String(menuViews)} />
            <StatCard label={t("tenant.overview.qrScans")} value={String(qrScans)} />
            <StatCard label={t("tenant.overview.totalItems")} value={String(itemsCount)} />
          </>
        )}
      </div>

      <Card className="border-indigo-100">
        <CardHeader>
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            {t("tenant.overview.weeklySummary")}
          </div>
        </CardHeader>
        <CardContent>
          {!aiData && !aiLoading && !aiError ? (
            <div className="py-6 text-center">
              <Button onClick={fetchAiInsights}>{t("tenant.overview.generateSummary")}</Button>
            </div>
          ) : null}
          {aiLoading ? <p className="py-6 text-center text-sm text-zinc-500">{t("tenant.overview.analyzing")}</p> : null}
          {aiError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p>{aiError}</p>
              <Button variant="secondary" className="mt-3" onClick={fetchAiInsights}>
                {t("tenant.overview.retry")}
              </Button>
            </div>
          ) : null}
          {aiData ? (
            <div className="space-y-5">
              {aiData.weekly_summary ? (
                <p className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm leading-relaxed text-zinc-700">
                  {aiData.weekly_summary}
                </p>
              ) : null}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h3 className="mb-2 flex items-center gap-1 text-sm font-bold text-emerald-800">
                    <TrendingUp className="h-4 w-4" /> {t("tenant.overview.opportunities")}
                  </h3>
                  <div className="space-y-2">
                    {(aiData.opportunities || []).map((opp, i) => (
                      <div key={i} className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-xs">
                        <strong className="block text-emerald-900">{opp.title}</strong>
                        <span className="text-emerald-700">{opp.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 flex items-center gap-1 text-sm font-bold text-amber-800">
                    <AlertCircle className="h-4 w-4" /> {t("tenant.overview.risks")}
                  </h3>
                  <div className="space-y-2">
                    {(aiData.risks || []).map((risk, i) => (
                      <div key={i} className="rounded-lg border border-amber-100 bg-amber-50 p-3 text-xs">
                        <strong className="block text-amber-900">{risk.title}</strong>
                        <span className="text-amber-700">{risk.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {(aiData.recommendations || []).length > 0 ? (
                <ul className="space-y-2">
                  {aiData.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2 text-sm text-zinc-700">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">{t("tenant.overview.mostViewed")}</div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-12 rounded-xl" />
                <Skeleton className="h-12 rounded-xl" />
              </div>
            ) : mostViewed.length === 0 ? (
              <div className="py-6 text-center text-sm text-zinc-500">{t("tenant.overview.noViewData")}</div>
            ) : (
              <div className="space-y-2">
                {mostViewed.slice(0, 5).map((item, idx) => (
                  <div
                    key={item?.item_id || idx}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 px-3 py-2 text-sm"
                  >
                    <div className="truncate font-medium text-zinc-900">{item?.name || t("tenant.overview.unnamed")}</div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-xs text-zinc-400">{t("tenant.overview.views")}</span>
                      <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                        {item?.views || 0}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
