"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../store/menuContext";
import { useMenuStore } from "../../store/menuStore";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../lib/menuSettings";
import { isAuthenticated } from "../../lib/auth";
import { isPlatformAdmin } from "../../lib/admin/platformAdmin";
import { useSetupProgress } from "../../lib/dashboard/useSetupProgress";
import GuidedSetupPanel from "../../components/dashboard/GuidedSetupPanel";
import MenuPhotoAiLauncher from "../../components/dashboard/MenuPhotoAiLauncher";
import DashboardQuickActions from "../../components/dashboard/DashboardQuickActions";
import { cn } from "../../components/ui/cn";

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

function OverviewStartCard({ href, title, desc }) {
  return (
    <Link
      href={href}
      className="flex min-h-[5.5rem] flex-col justify-center rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15"
    >
      <span className="text-base font-semibold text-zinc-900">{title}</span>
      <span className="mt-1 text-sm leading-snug text-zinc-600">{desc}</span>
    </Link>
  );
}

function OverviewStartLink({ href, children }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15"
    >
      {children}
    </Link>
  );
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

  const menuItems = useMenuStore((s) => s.items);
  const fetchMenu = useMenuStore((s) => s.fetchMenu);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated || !activeMenu?.id) return;
    void fetchMenu();
  }, [hydrated, activeMenu?.id, fetchMenu]);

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

  const isCashier = account?.role === "cashier";
  const isPlatformAdminUser = isPlatformAdmin(account);
  const roleValue = isPlatformAdminUser
    ? t("admin.role.platformAdmin")
    : account?.role === "mall_owner"
      ? t("dash.role.mallOwner")
      : isCashier
        ? t("dash.role.cashier")
        : t("dash.role.owner");
  const accountName = account?.name || account?.email || "—";
  const activeMenuLabel = activeMenu?.name || t("dash.overview.noActiveMenu");
  const lastUpdatedLabel = lastUpdated ? lastUpdated.toLocaleTimeString(locale === "ar" ? "ar-IQ" : "en-US") : "—";

  const totalOrders = Number(analytics?.totals?.orders ?? 0);
  const totalRevenue = Number(analytics?.totals?.revenue ?? 0);
  const ratingAvg = Number(ratingsSummary?.avg_restaurant ?? ratingsSummary?.restaurant_avg ?? 0);
  const ratingCount = Number(ratingsSummary?.total ?? analytics?.ratings?.total ?? 0);

  const setupProgress = useSetupProgress({
    menusCount: menus.length,
    activeMenuId: activeMenu?.id ?? null,
    itemsCount: menuItems.length,
  });
  const showGuidedSetup = !isCashier && !loading && !setupProgress.allComplete;

  const isMallRestaurant = activeMenu?.malls_count > 0 || (activeMenu?.malls && activeMenu.malls.length > 0);
  const activeMall = isMallRestaurant ? activeMenu.malls?.[0] : null;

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
          <MenuPhotoAiLauncher onCreated={() => void refreshOverview()} />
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : isMallRestaurant ? (
          <>
            <StatCard label="زيارات المنيو (عبر المول)" value={String(analytics?.funnel?.menu_views ?? 0)} />
            <StatCard label="قراءات الرمز (QR Scans)" value={String(analytics?.funnel?.qr_scans ?? 0)} />
            <StatCard label="مشاهدات المنتجات" value={String(analytics?.funnel?.product_views ?? 0)} />
            <StatCard label="متوسط التقييم" value={ratingAvg.toFixed(1)} hint={t("dash.overview.ratingCount", { count: ratingCount })} />
            <StatCard label="إجمالي الأصناف" value={String(menuItems.length)} />
            <StatCard label="اسم المول التابع له" value={activeMall?.name || "المول"} />
          </>
        ) : (
          <>
            <StatCard label={t("analytics.stat.revenue") || "الإيرادات"} value={formatMoney(totalRevenue)} />
            <StatCard label={t("analytics.stat.orders") || "الطلبات"} value={String(totalOrders)} />
            <StatCard label={t("dash.overview.pendingOrders") || "طلبات معلقة"} value={String(pendingCount)} />
            <StatCard label="طلبات مكتملة" value={String(orders.filter((o) => ["completed", "delivered", "ready", "done"].includes(String(o?.status || "").toLowerCase())).length)} />
            <StatCard label={t("dash.overview.rating") || "متوسط التقييم"} value={ratingAvg.toFixed(1)} hint={t("dash.overview.ratingCount", { count: ratingCount })} />
            <StatCard label="إجمالي الأصناف" value={String(menuItems.length)} />
          </>
        )}
      </div>

      {showGuidedSetup ? (
        <GuidedSetupPanel
          menusCount={menus.length}
          activeMenuId={activeMenu?.id ?? null}
          itemsCount={menuItems.length}
        />
      ) : null}

      <section
        className={cn(
          "rounded-2xl border border-zinc-200/90 bg-gradient-to-b from-zinc-50 to-white p-4 shadow-sm sm:p-5",
          showGuidedSetup && "hidden",
        )}
        aria-labelledby="dash-start-here"
      >
        <h2 id="dash-start-here" className="text-lg font-semibold tracking-tight text-zinc-900">
          {t("dash.overview.startHere.title")}
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          {activeMenu?.id ? t("dash.overview.startHere.subtitle") : t("dash.overview.startHere.subtitleNoMenu")}
        </p>

        {!activeMenu?.id ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <OverviewStartCard
              href="/dashboard/menus"
              title={t("dash.overview.start.pickMenu.title")}
              desc={t("dash.overview.start.pickMenu.desc")}
            />
            <OverviewStartCard
              href="/dashboard/create"
              title={t("dash.overview.start.createMenu.title")}
              desc={t("dash.overview.start.createMenu.desc")}
            />
          </div>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <OverviewStartCard
                href="/dashboard/menu/catalog"
                title={t("dash.overview.start.menuContent.title")}
                desc={t("dash.overview.start.menuContent.desc")}
              />
              <OverviewStartCard
                href="/dashboard/orders"
                title={t("dash.overview.start.orders.title")}
                desc={t("dash.overview.start.orders.desc")}
              />
              <OverviewStartCard
                href="/dashboard/menu"
                title={t("dash.overview.start.preview.title")}
                desc={t("dash.overview.start.preview.desc")}
              />
            </div>
            {!isCashier ? (
              <>
                <div className="mt-4 flex flex-wrap gap-2">
                  <OverviewStartLink href="/dashboard/menu/settings">{t("dash.overview.start.settings.title")}</OverviewStartLink>
                  <OverviewStartLink href="/dashboard/menu/appearance">{t("dash.nav.appearance")}</OverviewStartLink>
                  <OverviewStartLink href="/dashboard/create">{t("dash.overview.start.newMenu.title")}</OverviewStartLink>
                  <OverviewStartLink href="/dashboard/menus">{t("dash.nav.menus")}</OverviewStartLink>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-zinc-500">{t("dash.overview.moreToolsHint")}</p>
              </>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">{t("dash.overview.moreToolsCashier")}</p>
            )}
          </>
        )}
      </section>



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
                      <div className="shrink-0 text-xs text-zinc-700">{String(order.status || "").toUpperCase()}</div>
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

    </div>
  );
}
