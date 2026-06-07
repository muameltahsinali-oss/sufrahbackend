"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { isAuthenticated } from "../../lib/auth";
import { useMenuContext } from "../../store/menuContext";
import { useMenuStore } from "../../store/menuStore";
import TenantTaskNav, { buildTenantTaskNavSchema } from "../../components/tenant-dashboard/sidebar/TenantTaskNav";
import { Skeleton } from "../../components/ui/Skeleton";
import { cn } from "../../components/ui/cn";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { pathRequiresActiveMenu } from "../../lib/dashboard/menuRouteGuard";
import { menuApi } from "../../features/menu/menu.api";

function TenantDashboardLayoutInner({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const isAr = locale === "ar";

  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

  const hydrate = useMenuStore((s) => s.hydrate);
  const fetchMenu = useMenuStore((s) => s.fetchMenu);

  const [menus, setMenus] = useState([]);
  const [menusLoaded, setMenusLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [authUser, setAuthUserState] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const hasActiveMenu = Boolean(hydrated && activeMenu?.id);
  const isMallRestaurant = Boolean(hasActiveMenu && activeMenu?.is_mall_restaurant);
  const activeMall = isMallRestaurant && Array.isArray(activeMenu?.malls) && activeMenu.malls.length > 0 ? activeMenu.malls[0] : null;

  // Removing automatic redirect to /dashboard. Handled via Role Boundary Screen below.

  useEffect(() => {
    if (!mounted) return;
    const ok = isAuthenticated();
    if (!ok) {
      const nextPath = pathname?.startsWith("/tenant-dashboard") ? pathname : "/tenant-dashboard";
      router.replace(`/auth/login?next=${encodeURIComponent(nextPath)}`);
    }
    setAuthed(ok);
  }, [mounted, pathname, router]);

  useEffect(() => {
    const cached = getAuthUser();
    if (cached) {
      setAuthUserState(cached);
      if (cached.role === "mall_owner") {
        router.replace("/mall-dashboard");
        return;
      }
    }
  }, [authed, router]);

  const loadMenus = useCallback(async () => {
    if (!authed) {
      setMenus([]);
      setMenusLoaded(false);
      return;
    }
    try {
      const res = await menuApi.listMenus();
      setMenus(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setMenus([]);
    } finally {
      setMenusLoaded(true);
    }
  }, [authed]);

  useEffect(() => {
    void loadMenus();
  }, [loadMenus]);

  useEffect(() => {
    if (menusLoaded && menus.length > 0) {
      if (!activeMenu?.id) {
        const mallMenus = menus.filter(m => m.is_mall_restaurant);
        if (mallMenus.length > 0) {
          setActiveMenu(mallMenus[0]);
        } else {
          router.replace("/dashboard");
        }
      } else {
        // Sync activeMenu with fresh data from server to ensure it has malls_count and malls
        const freshActive = menus.find(m => String(m.id) === String(activeMenu.id));
        if (freshActive && JSON.stringify(freshActive) !== JSON.stringify(activeMenu)) {
          setActiveMenu(freshActive);
        }
      }
    }
  }, [menusLoaded, menus, activeMenu, setActiveMenu, router]);

  if (!mounted) return null;

  const sidebarSchema = buildTenantTaskNavSchema({
    t,
    activeMenu,
    activeMall,
  });

  return (
    <div className="flex min-h-dvh bg-[#F9FAFB]" dir={isAr ? "rtl" : "ltr"}>
      {/* Sidebar - Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-e border-black/5 bg-white lg:flex">
        <div className="flex h-16 items-center px-6">
          <BrandLogo />
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <TenantTaskNav
            schema={sidebarSchema}
            menus={menus}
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

              {/* Desktop Header Items */}
              <div className="hidden min-w-0 flex-wrap items-center justify-end gap-2.5 lg:flex lg:shrink-0">
                {hasActiveMenu && activeMall ? (
                  <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-1.5">
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 uppercase">
                      🏪 تابع لمول: {activeMall.name}
                    </span>
                  </div>
                ) : null}

                <LanguageToggle variant="icon" />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            {!isMallRestaurant && hasActiveMenu ? (
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-soft sm:p-6 text-center py-10">
                <div className="text-xl font-bold tracking-tight text-ink">
                  مطعم خارجي (Standard)
                </div>
                <div className="mt-2 text-sm text-ash max-w-md mx-auto">
                  هذا المطعم غير مرتبط بمول. يرجى استخدام لوحة التحكم الأساسية لإدارة هذا المطعم.
                </div>
                <div className="mt-6">
                  <button 
                    onClick={() => router.push("/dashboard")}
                    className="inline-flex items-center justify-center rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-ink/90 focus:outline-none focus:ring-2 focus:ring-ink/20"
                  >
                    الانتقال إلى لوحة التحكم الأساسية
                  </button>
                </div>
              </div>
            ) : (
              children
            )}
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
              <TenantTaskNav
                schema={sidebarSchema}
                menus={menus}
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
    </div>
  );
}

function TenantLayoutFallback() {
  return (
    <div className="min-h-dvh bg-[#F9FAFB] px-4 py-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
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
