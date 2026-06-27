"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMenuContext } from "../../store/menuContext";
import { menuApi } from "../../features/menu/menu.api";
import { getAuthUser } from "../../lib/authSession";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../../components/ui/cn";
import TenantSidebar from "../../components/tenant-dashboard/TenantSidebar";
import MallStatusBanner from "../../components/tenant-dashboard/MallStatusBanner";
import RestaurantOpenToggle from "../../components/dashboard/RestaurantOpenToggle";
import AyanFloatingButton from "../../components/support/AyanFloatingButton";
import { useBodyScrollLock, reconcileBodyScrollLock } from "../../lib/dom/bodyScrollLock";
import { useClientMounted } from "../../lib/hooks/useClientMounted";
import { isMallVisibilityBlocked } from "../../lib/mall/tenantMallUtils";

function TenantDashboardLayoutInner({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, dir } = useI18n();

  const mounted = useClientMounted();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const clearActiveMenu = useMenuContext((s) => s.clearActiveMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  const authUser = getAuthUser();
  const isCashier = authUser?.role === "cashier";
  const visibilityBlocked = isMallVisibilityBlocked(activeMenu);

  const [menus, setMenus] = useState([]);
  const [menusLoaded, setMenusLoaded] = useState(false);
  const mallMenus = useMemo(
    () => menus.filter((m) => Boolean(m.is_mall_restaurant)),
    [menus],
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await menuApi.listMenus();
        if (cancelled) return;
        const loadedMenus = Array.isArray(res?.data) ? res.data : [];
        setMenus(loadedMenus);
        setMenusLoaded(true);
      } catch (err) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          router.push("/auth/login");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!menusLoaded) return;

    if (activeMenu?.id) {
      const fresh = mallMenus.find((m) => String(m.id) === String(activeMenu.id));
      if (!fresh) {
        if (mallMenus.length > 0) {
          setActiveMenu(mallMenus[0]);
        } else {
          clearActiveMenu();
        }
        return;
      }

      const mallsJson = JSON.stringify(fresh.malls ?? []);
      const cachedMallsJson = JSON.stringify(activeMenu.malls ?? []);
      const mallMetaChanged =
        mallsJson !== cachedMallsJson ||
        fresh.is_mall_restaurant !== activeMenu.is_mall_restaurant;
      if (mallMetaChanged) {
        setActiveMenu({
          ...activeMenu,
          malls: fresh.malls,
          is_mall_restaurant: fresh.is_mall_restaurant,
        });
      }
      return;
    }

    if (mallMenus.length > 0) {
      setActiveMenu(mallMenus[0]);
    } else if (menusLoaded && mallMenus.length === 0) {
      router.replace("/dashboard");
    }
  }, [menusLoaded, menus, mallMenus, activeMenu, setActiveMenu, clearActiveMenu, router]);

  useEffect(() => {
    if (!isCashier) return;
    const allowed =
      pathname?.startsWith("/tenant-dashboard/orders") ||
      pathname?.startsWith("/tenant-dashboard/account");
    if (!allowed) {
      router.replace("/tenant-dashboard/orders");
    }
  }, [isCashier, pathname, router]);

  useBodyScrollLock(mobileNavOpen);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    reconcileBodyScrollLock();
  }, [pathname]);

  if (!mounted) return null;

  return (
    <div className="flex min-h-dvh bg-slate-50" dir={dir}>
      {!isCashier ? (
        <aside className="hidden w-64 shrink-0 flex-col border-e border-black/5 bg-white lg:flex">
          <div className="flex h-16 items-center px-6">
            <BrandLogo />
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <TenantSidebar
              menus={mallMenus}
              activeMenu={activeMenu}
              onSwitchMenu={setActiveMenu}
              t={t}
              isAr={dir === "rtl"}
              isCashier={false}
            />
          </div>
        </aside>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-black/5 bg-white/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6">
            <div className="flex flex-1 items-center gap-4">
              {!isCashier ? (
                <div className="lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(true)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/5 bg-white text-graphite transition hover:bg-mist"
                  >
                    <span className="sr-only">{t("tenant.nav.openMenu")}</span>
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                      <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-slate-900">
                    {pathname?.startsWith("/tenant-dashboard/account") ? t("tenant.nav.account") : t("tenant.nav.orders")}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => router.push("/tenant-dashboard/account")}
                      className="rounded-xl border border-black/8 px-3 py-2 text-xs font-semibold text-graphite transition hover:bg-mist"
                    >
                      {t("tenant.nav.account")}
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push("/auth/logout")}
                      className="rounded-xl border border-black/8 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                      {t("dash.logout")}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex-1" />

              {activeMenu?.id && !visibilityBlocked ? (
                <div className="lg:hidden">
                  <RestaurantOpenToggle t={t} compact />
                </div>
              ) : null}

              <div className="hidden min-w-0 flex-wrap items-center justify-end gap-2.5 lg:flex lg:shrink-0">
                {activeMenu?.id && !visibilityBlocked ? <RestaurantOpenToggle t={t} /> : null}
                <LanguageToggle variant="icon" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6">
            {activeMenu?.id ? <MallStatusBanner menu={activeMenu} /> : null}
            {children}
          </div>
        </main>
      </div>

      {!isCashier && mobileNavOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative flex w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-black/5 px-6">
              <BrandLogo />
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist text-graphite transition hover:bg-black/5"
                onClick={() => setMobileNavOpen(false)}
              >
                <span className="sr-only">{t("tenant.nav.closeMenu")}</span>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                  <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <TenantSidebar
                menus={mallMenus}
                activeMenu={activeMenu}
                onSwitchMenu={(m) => {
                  setActiveMenu(m);
                  setMobileNavOpen(false);
                }}
                t={t}
                isAr={dir === "rtl"}
                isCashier={false}
              />
            </div>
          </div>
        </div>
      ) : null}

      {!isCashier ? (
        <AyanFloatingButton
          audience="tenant"
          menuId={activeMenu?.id ?? null}
          menuName={activeMenu?.name ?? ""}
        />
      ) : null}
    </div>
  );
}

function TenantLayoutFallback() {
  return (
    <div className="min-h-dvh bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="h-16 w-full animate-pulse rounded-xl bg-slate-200" />
        <div className="h-64 w-full animate-pulse rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function TenantDashboardLayout({ children }) {
  return (
    <Suspense fallback={<TenantLayoutFallback />}>
      <TenantDashboardLayoutInner>{children}</TenantDashboardLayoutInner>
    </Suspense>
  );
}
