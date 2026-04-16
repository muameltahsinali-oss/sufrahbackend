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

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-zinc-950">
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{value}</div>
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
  }, [hydrate]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  async function fetchAnalytics() {
    if (!analyticsAllowed) return;
    if (!activeMenu?.id) return;
    setLoading(true);
    setError("");
    try {
      const json = await menuApi.getAnalytics(activeMenu.id, 14);
      setData(json?.data ?? null);
    } catch (e) {
      setError(e?.message || t("analytics.err.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeMenu?.id && analyticsAllowed) fetchAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMenu?.id, analyticsAllowed]);

  const chart = useMemo(() => {
    const daily = data?.daily ?? [];
    const max = Math.max(1, ...daily.map((d) => Number(d.orders_count || 0)));
    return { daily, max };
  }, [data]);

  const menuNameLabel = activeMenu?.name?.trim() || t("analytics.yourMenu");

  if (!planHydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (!analyticsAllowed) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("analytics.title")}</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {t("analytics.upgradeSubtitle")}
            </p>
          </div>
        </div>
        <Card className="border-amber-200/80 bg-amber-50/60 dark:border-amber-500/25 dark:bg-amber-500/10">
          <CardHeader>
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <svg
                viewBox="0 0 24 24"
                width={20}
                height={20}
                className="inline-block h-5 w-5 max-h-5 max-w-5 shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M7 11V8a5 5 0 0 1 10 0v3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
              </svg>
              {t("analytics.upgradeCardTitle")}
            </div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {t("analytics.upgradeCardDesc")}
            </div>
          </CardHeader>
          <CardContent>
            <Button type="button" onClick={() => router.push("/dashboard/billing")}>
              {t("analytics.viewPlans")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("analytics.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {t("analytics.subtitle", { name: menuNameLabel })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={fetchAnalytics} disabled={loading || !activeMenu?.id}>
            {t("common.refresh")}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : null}

      {!loading && data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat label={t("analytics.stat.orders")} value={String(data?.totals?.orders ?? 0)} />
            <Stat label={t("analytics.stat.revenue")} value={formatMoney(data?.totals?.revenue ?? 0)} />
            <Stat label={t("analytics.stat.topQty")} value={String((data?.top_items?.[0]?.qty ?? 0) || 0)} />
          </div>

          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("analytics.daily")}</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("analytics.dailySub")}</div>
            </CardHeader>
            <CardContent>
              {chart.daily.length === 0 ? (
                <div className="text-sm text-zinc-600 dark:text-zinc-400">{t("analytics.noOrders")}</div>
              ) : (
                <div className="grid grid-cols-14 gap-2">
                  {chart.daily.map((d) => {
                    const h = Math.round((Number(d.orders_count || 0) / chart.max) * 72);
                    return (
                      <div key={d.day} className="flex flex-col items-center gap-2">
                        <div
                          className={cn("w-full rounded-xl bg-zinc-900/80 dark:bg-white/20")}
                          style={{ height: `${Math.max(6, h)}px` }}
                          title={`${d.day}: ${d.orders_count}`}
                        />
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                          {String(d.day).slice(5)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("analytics.topItems")}</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("analytics.topItemsSub")}</div>
            </CardHeader>
            <CardContent>
              {(data?.top_items ?? []).length === 0 ? (
                <div className="text-sm text-zinc-600 dark:text-zinc-400">{t("analytics.noItemData")}</div>
              ) : (
                <div className="space-y-2">
                  {(data?.top_items ?? []).map((it) => (
                    <div
                      key={it.item_id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-zinc-950"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-zinc-900 dark:text-zinc-100">{it.name}</div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {t("analytics.itemNum", { id: it.item_id })}
                        </div>
                      </div>
                      <div className="shrink-0 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
                        {it.qty}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
