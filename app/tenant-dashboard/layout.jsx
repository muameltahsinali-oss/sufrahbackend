"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../store/menuContext";
import { menuApi } from "../../features/menu/menu.api";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../../components/ui/cn";
import TenantSidebar from "../../components/tenant-dashboard/TenantSidebar";
import RestaurantOpenToggle from "../../components/dashboard/RestaurantOpenToggle";
import AyanFloatingButton from "../../components/support/AyanFloatingButton";
import { useClientMounted } from "../../lib/hooks/useClientMounted";

function TenantDashboardLayoutInner({ children }) {
  const router = useRouter();
  const { t, lang } = useI18n();
  const isAr = lang === "ar";
  
  const mounted = useClientMounted();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const clearActiveMenu = useMenuContext((s) => s.clearActiveMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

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
      const owned = mallMenus.some((m) => String(m.id) === String(activeMenu.id));
      if (!owned) {
        if (mallMenus.length > 0) {
          setActiveMenu(mallMenus[0]);
        } else {
          clearActiveMenu();
        }
        return;
      }
    }

    if (mallMenus.length > 0 && !activeMenu?.id) {
      setActiveMenu(mallMenus[0]);
    } else if (menusLoaded && mallMenus.length === 0) {
      router.replace("/dashboard");
    }
  }, [menusLoaded, menus, mallMenus, activeMenu, setActiveMenu, clearActiveMenu, router]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  if (!mounted) return null;

  return (
    <div className="flex min-h-dvh bg-[#F9FAFB]" dir={isAr ? "rtl" : "ltr"}>
      {/* Sidebar - Desktop */}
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
            isAr={isAr}
          />
        </div>
      </aside>

      {/* Main content wrapper */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-black/5 bg-white/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6">
            <div className="flex flex-1 items-center gap-4">
              <div className="lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-black/5 bg-white text-graphite transition hover:bg-mist"
                >
                  <span className="sr-only">Open Menu</span>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                    <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="flex-1" />

              {activeMenu?.id ? (
                <div className="lg:hidden">
                  <RestaurantOpenToggle t={t} compact />
                </div>
              ) : null}

              {/* Desktop Header Items */}
              <div className="hidden min-w-0 flex-wrap items-center justify-end gap-2.5 lg:flex lg:shrink-0">
                {activeMenu?.id ? <RestaurantOpenToggle t={t} /> : null}
                <LanguageToggle variant="icon" />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className={cn("relative flex w-full max-w-xs flex-col bg-white shadow-2xl transition-transform", isAr ? "translate-x-0" : "-translate-x-0")}>
            <div className="flex h-16 items-center justify-between px-6 border-b border-black/5">
              <BrandLogo />
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist text-graphite transition hover:bg-black/5"
                onClick={() => setMobileNavOpen(false)}
              >
                <span className="sr-only">Close menu</span>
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
                isAr={isAr}
              />
            </div>
          </div>
        </div>
      )}
      <AyanFloatingButton
        audience="tenant"
        menuId={activeMenu?.id ?? null}
        menuName={activeMenu?.name ?? ""}
      />
    </div>
  );
}

function TenantLayoutFallback() {
  return (
    <div className="min-h-dvh bg-[#F9FAFB] px-4 py-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="h-16 w-full animate-pulse bg-gray-200 rounded-xl" />
        <div className="h-64 w-full animate-pulse bg-gray-200 rounded-xl" />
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
