"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../store/menuContext";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../lib/menuSettings";
import { isAuthenticated } from "../../lib/auth";

function StatCard({ label, value, hint }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">{value}</div>
        {hint ? <div className="mt-1 text-xs text-zinc-500">{hint}</div> : null}
      </CardContent>
    </Card>
  );
}

function statusKey(status) {
  const normalized = String(status || "").toLowerCase();
  return `order.status.${normalized}`;
}

export default function DashboardHomePage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [account, setAccount] = useState(null);
  const [menus, setMenus] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [ratingsSummary, setRatingsSummary] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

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

  const refreshOverview = useCallback(async () => {
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [meJson, menusJson] = await Promise.all([menuApi.getMe(), menuApi.listMenus()]);
      const me = meJson?.data?.user ?? null;
      const menusList = Array.isArray(menusJson?.data) ? menusJson.data : [];
      setAccount(me);
      setMenus(menusList);

      const menuForOverview = activeMenu?.id
        ? activeMenu
        : menusList[0] ?? null;
      if (!activeMenu?.id && menuForOverview?.id) {
        setActiveMenu(menuForOverview);
      }

      if (!menuForOverview?.id) {
        setAnalytics(null);
        setRatingsSummary(null);
        setOrders([]);
        setLastUpdated(new Date());
        return;
      }

      const [analyticsRes, ratingsRes, ordersRes] = await Promise.allSettled([
        menuApi.getAnalytics(menuForOverview.id, 14),
        menuApi.getMenuRatingsSummary(menuForOverview.id),
        menuApi.getOrders(menuForOverview.id),
      ]);

      setAnalytics(analyticsRes.status === "fulfilled" ? analyticsRes.value?.data ?? null : null);
      setRatingsSummary(ratingsRes.status === "fulfilled" ? ratingsRes.value?.data ?? null : null);

      const ordersList =
        ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value?.data)
          ? ordersRes.value.data
          : [];
      setOrders(ordersList);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e?.message || t("dash.overview.err.load"));
    } finally {
      setLoading(false);
    }
  }, [activeMenu, setActiveMenu, t]);

  useEffect(() => {
    if (!hydrated) return;
    void refreshOverview();
  }, [hydrated, refreshOverview]);

  const latestOrders = useMemo(
    () =>
      [...orders]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5),
    [orders],
  );
  const topItems = useMemo(() => (Array.isArray(analytics?.top_items) ? analytics.top_items.slice(0, 5) : []), [analytics?.top_items]);
  const pendingCount = useMemo(() => orders.filter((o) => String(o?.status || "").toLowerCase() === "pending").length, [orders]);

  const roleValue = account?.role === "cashier" ? t("dash.role.cashier") : t("dash.role.owner");
  const accountName = account?.name || account?.email || "—";
  const activeMenuLabel = activeMenu?.name || t("dash.overview.noActiveMenu");
  const lastUpdatedLabel = lastUpdated ? lastUpdated.toLocaleTimeString(locale === "ar" ? "ar-IQ" : "en-US") : "—";

  const totalOrders = Number(analytics?.totals?.orders ?? 0);
  const totalRevenue = Number(analytics?.totals?.revenue ?? 0);
  const ratingAvg = Number(ratingsSummary?.avg_restaurant ?? ratingsSummary?.restaurant_avg ?? 0);
  const ratingCount = Number(ratingsSummary?.total ?? analytics?.ratings?.total ?? 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("dash.overview.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {t("dash.overview.subtitle", { menu: activeMenuLabel, time: lastUpdatedLabel })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" onClick={() => void refreshOverview()} disabled={loading}>
            {t("common.refresh")}
          </Button>
          <Button type="button" onClick={() => router.push("/dashboard/create")}>
            {t("dash.nav.createMenu")}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">{t("dash.overview.accountTitle")}</div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-zinc-700">
            <div><span className="text-zinc-500">{t("common.name")}:</span> {accountName}</div>
            <div><span className="text-zinc-500">{t("dash.overview.role")}:</span> {roleValue}</div>
            <div><span className="text-zinc-500">{t("dash.nav.menus")}:</span> {menus.length}</div>
            <div><span className="text-zinc-500">{t("dash.activeMenu")}:</span> {activeMenuLabel}</div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {loading ? (
            <>
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </>
          ) : (
            <>
              <StatCard label={t("analytics.stat.orders")} value={String(totalOrders)} />
              <StatCard label={t("analytics.stat.revenue")} value={formatMoney(totalRevenue)} />
              <StatCard label={t("dash.overview.pendingOrders")} value={String(pendingCount)} />
              <StatCard label={t("dash.overview.rating")} value={ratingAvg.toFixed(1)} hint={t("dash.overview.ratingCount", { count: ratingCount })} />
            </>
          )}
        </div>
      </div>

      {!activeMenu?.id ? (
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-semibold text-zinc-900">{t("gate.noMenus.title")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("dash.overview.noActiveMenuDesc")}</div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => router.push("/dashboard/create")}>{t("dash.nav.createMenu")}</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900">{t("dash.overview.latestOrders")}</div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                </div>
              ) : latestOrders.length === 0 ? (
                <div className="text-sm text-zinc-600">{t("orders.emptyFilter")}</div>
              ) : (
                <div className="space-y-2">
                  {latestOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 px-3 py-2 text-sm">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-zinc-900">
                          {order.customer_name || t("orders.customerFallback")} <span className="text-zinc-500">#{order.id}</span>
                        </div>
                        <div className="truncate text-xs text-zinc-500">{order.created_at ? new Date(order.created_at).toLocaleString() : "—"}</div>
                      </div>
                      <div className="shrink-0 text-xs text-zinc-700">{t(statusKey(order.status))}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-sm font-semibold text-zinc-900">{t("analytics.topItems")}</div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                </div>
              ) : topItems.length === 0 ? (
                <div className="text-sm text-zinc-600">{t("analytics.noItemData")}</div>
              ) : (
                <div className="space-y-2">
                  {topItems.map((item) => (
                    <div key={item.item_id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 px-3 py-2 text-sm">
                      <div className="truncate font-medium text-zinc-900">{item.name}</div>
                      <div className="shrink-0 rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700">{item.qty}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-zinc-900">{t("dash.overview.quickActions")}</div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => router.push("/dashboard/orders")}>
              {t("dash.nav.liveOrders")}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/dashboard/menu")}>
              {t("dash.nav.preview")}
            </Button>
            <Button type="button" onClick={() => router.push("/dashboard/create")}>
              {t("dash.nav.createMenu")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

