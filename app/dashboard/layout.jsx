"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isAuthenticated } from "../../lib/auth";
import { useMenuContext } from "../../store/menuContext";
import { useMenuStore } from "../../store/menuStore";
import DashboardTaskNav, { buildDashboardTaskNavSchema } from "../../components/dashboard/sidebar/DashboardTaskNav";
import SidebarIcon from "../../components/dashboard/sidebar/SidebarIcons";
import { resolveNavGroupFromRoute } from "../../components/dashboard/sidebar/navUtils";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { cn } from "../../components/ui/cn";
import { useToastStore } from "../../components/ui/toastStore";
import { menuApi } from "../../features/menu/menu.api";
import { useUserPlanStore } from "../../store/userPlanStore";
import { isEntitled, subscriptionPatchFromApiUser } from "../../lib/permissions";
import TrialBanner from "../../components/subscription/TrialBanner";
import SubscriptionPaywall from "../../components/subscription/SubscriptionPaywall";
import { useI18n } from "../../lib/i18n/useI18n";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { Modal } from "../../components/ui/Modal";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import OnboardingTour from "../../components/dashboard/OnboardingTour";
import AiMenuOnboardingModal from "../../components/dashboard/AiMenuOnboardingModal";
import AiCatalogReviewModal from "../../components/dashboard/AiCatalogReviewModal";
import DashboardQuickActions from "../../components/dashboard/DashboardQuickActions";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import { isPlatformAdmin } from "../../lib/admin/platformAdmin";
import { normalizeAiCatalog, parseAiWithFallback } from "../../lib/ai/menuParseUtils";
import {
  createMenuFromAiCatalog as persistAiCatalogAsMenu,
  importAiCatalogToMenu,
} from "../../features/menu/aiMenuCreate";
import { pathRequiresActiveMenu } from "../../lib/dashboard/menuRouteGuard";
import MenuPhotoAiLauncher from "../../components/dashboard/MenuPhotoAiLauncher";
import PlaceholderImagesLoadingHost from "../../components/dashboard/PlaceholderImagesLoadingOverlay";
import RestaurantOpenToggle from "../../components/dashboard/RestaurantOpenToggle";
import AyanFloatingButton from "../../components/support/AyanFloatingButton";
import { clearActingOwnerId, getActingOwnerId, setActingOwnerId } from "../../lib/actingOwner";

function Icon({ name, className = "" }) {
  const common = { className: cn("h-4 w-4", className), fill: "none", "aria-hidden": true, viewBox: "0 0 24 24" };
  if (name === "home")
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  if (name === "menu")
    return (
      <svg {...common}>
        <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  if (name === "orders")
    return (
      <svg {...common}>
        <path d="M7 7h10M7 12h10M7 17h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M6 3h12a2 2 0 0 1 2 2v15l-3-2-3 2-3-2-3 2-2-1V5a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  if (name === "eye")
    return (
      <svg {...common}>
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  if (name === "palette")
    return (
      <svg {...common}>
        <path d="M12 3a9 9 0 1 0 0 18h1.2a2.8 2.8 0 0 0 0-5.6H12a2.2 2.2 0 0 1 0-4.4h2.4a2.6 2.6 0 0 0 0-5.2H12Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7.5 10.2h.01M9.7 7.9h.01M14.3 7.9h.01M16.5 10.2h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (name === "settings")
    return (
      <svg {...common}>
        <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M19.4 12a7.6 7.6 0 0 0-.1-1l2-1.6-1.9-3.3-2.4 1a7.8 7.8 0 0 0-1.7-1l-.4-2.6H10l-.4 2.6a7.8 7.8 0 0 0-1.7 1l-2.4-1L3.6 9.4l2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6 1.9 3.3 2.4-1a7.8 7.8 0 0 0 1.7 1l.4 2.6h4.6l.4-2.6a7.8 7.8 0 0 0 1.7-1l2.4 1 1.9-3.3-2-1.6c.1-.3.1-.7.1-1Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  if (name === "card")
    return (
      <svg {...common}>
        <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3 10h18" stroke="currentColor" strokeWidth="1.8" />
        <path d="M7 14h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  if (name === "logout")
    return (
      <svg {...common}>
        <path d="M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path
          d="M3 12h10m0 0-3-3m3 3-3 3"
          className="rtl:-scale-x-100 [transform-box:fill-box] [transform-origin:center]"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function LockIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={14}
      height={14}
      className={cn("inline-block h-3.5 w-3.5 max-h-[14px] max-w-[14px] shrink-0 text-current opacity-60", className)}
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
  );
}

function NavItem({ href, icon, label, active, disabled, locked, onClick }) {
  const cls = cn(
    "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
    disabled
      ? "cursor-not-allowed opacity-50"
      : active
        ? "bg-mist text-ink shadow-sm"
        : "text-graphite hover:bg-mist",
  );

  if (disabled) {
    return (
      <div className={cls} aria-disabled="true">
        <Icon name={icon} className={active ? "text-ink" : ""} />
        <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
          {label}
          {locked ? <LockIcon className={active ? "text-ink" : ""} /> : null}
        </span>
      </div>
    );
  }

  return (
    <Link href={href} onClick={onClick} className={cls}>
      <Icon name={icon} className={active ? "text-ink" : ""} />
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
        {label}
        {locked ? <LockIcon className={active ? "text-ink" : ""} /> : null}
      </span>
    </Link>
  );
}

function MenuSelect({ value, options, onChange, ariaLabel, placeholder, className }) {
  return (
    <div className={cn("relative min-w-0 max-w-full sm:max-w-[min(220px,100%)]", className)}>
      <select
        value={value}
        onChange={onChange}
        className={cn(
          "h-11 min-h-[44px] w-full min-w-0 appearance-none rounded-xl border border-black/5 bg-white px-3 pe-9 text-sm text-ink shadow-sm outline-none transition sm:min-w-[180px] sm:w-[220px]",
          "focus:border-silver focus:ring-2 focus:ring-ink/10",
        )}
        aria-label={ariaLabel}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.id} value={String(o.id)}>
            {o.name}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash"
        fill="none"
        aria-hidden="true"
      >
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function ActiveMenuInteractiveBox({ activeMenuName, hasActiveMenu, menuOptions, activeMenu, pickActiveMenu, router, t, isAr, showHint = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative z-40">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-start rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-soft transition hover:bg-mist hover:border-black/20 focus:outline-none focus:ring-2 focus:ring-ink/10"
      >
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-ash">{t("dash.activeMenu")}</div>
          <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-70 text-ash" fill="none" aria-hidden="true">
            <path d={isAr ? "M14 7l-5 5 5 5" : "M10 7l5 5-5 5"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="mt-1 truncate text-sm font-semibold text-ink">{activeMenuName}</div>
        {!hasActiveMenu && showHint ? (
          <div className="mt-2 text-xs text-ash">{t("dash.activeMenu.hint")}</div>
        ) : null}
      </button>
      
      <div
        className={cn(
          "absolute start-0 top-full mt-1 w-full min-w-[15rem] rounded-xl border border-black/5 bg-white p-1 shadow-xl transition duration-150 md:top-0 md:w-64",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
          isAr
            ? cn("md:end-full md:me-2", isOpen ? "md:translate-x-0" : "md:translate-x-1")
            : cn("md:start-full md:ms-2", isOpen ? "md:translate-x-0" : "md:-translate-x-1"),
        )}
      >
        {menuOptions.length ? (
          <>
            {menuOptions.map((o) => {
              const selected = String(activeMenu?.id || "") === String(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    pickActiveMenu(o);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-sm transition",
                    selected ? "bg-mist text-ink" : "text-graphite hover:bg-mist",
                  )}
                >
                  <span className="truncate">{o.name}</span>
                  <span className="text-[11px] text-ash">#{o.id}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                router.push("/dashboard/create");
                setIsOpen(false);
              }}
              className="mt-1 flex w-full items-center gap-2 rounded-lg border border-dashed border-silver px-2.5 py-2 text-start text-sm font-semibold text-ink transition hover:bg-mist"
            >
              {t("dash.createMenu.clearCta")}
            </button>
          </>
        ) : (
          <>
            <div className="px-2.5 py-2 text-xs text-ash">{t("gate.noMenus.title")}</div>
            <button
              type="button"
              onClick={() => {
                router.push("/dashboard/create");
                setIsOpen(false);
              }}
              className="mt-1 flex w-full items-center gap-2 rounded-lg border border-dashed border-silver px-2.5 py-2 text-start text-sm font-semibold text-ink transition hover:bg-mist"
            >
              {t("dash.createMenu.clearCta")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function DashboardLayoutInner({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pushToast = useToastStore((s) => s.push);
  const { t, isAr } = useI18n();

  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const clearActiveMenu = useMenuContext((s) => s.clearActiveMenu);

  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const setFromApiUser = useUserPlanStore((s) => s.setFromApiUser);
  const hydrateUx = useDashboardUxStore((s) => s.hydrate);
  const expandedNavGroupId = useDashboardUxStore((s) => s.expandedNavGroupId);
  const setExpandedNavGroupId = useDashboardUxStore((s) => s.setExpandedNavGroupId);
  const toggleNavAccordion = useDashboardUxStore((s) => s.toggleNavAccordion);
  const aiOnboardingDoneByUser = useDashboardUxStore((s) => s.aiOnboardingDoneByUser);
  const completeAiOnboardingFor = useDashboardUxStore((s) => s.completeAiOnboardingFor);
  const onboardingByUser = useDashboardUxStore((s) => s.onboardingByUser);
  const authOnboardingCompletedByUser = useDashboardUxStore((s) => s.authOnboardingCompletedByUser);
  const setOnboardingEntryFor = useDashboardUxStore((s) => s.setOnboardingEntryFor);
  const markOnboardingStepFor = useDashboardUxStore((s) => s.markOnboardingStepFor);
  const setAuthOnboardingCompletedFor = useDashboardUxStore((s) => s.setAuthOnboardingCompletedFor);

  const [menus, setMenus] = useState([]);
  const [menusLoaded, setMenusLoaded] = useState(false);
  const [menusError, setMenusError] = useState("");
  const [mounted, setMounted] = useState(false);
  const [authResolved, setAuthResolved] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [authUser, setAuthUserState] = useState(null);
  const [aiOnboardingBusy, setAiOnboardingBusy] = useState(false);
  const [aiReviewBusy, setAiReviewBusy] = useState(false);
  const [aiReviewDraft, setAiReviewDraft] = useState(null);
  const [aiReviewOpen, setAiReviewOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [aiOnboardingInitialMode, setAiOnboardingInitialMode] = useState("photo");
  const [queryAiOnboardOpen, setQueryAiOnboardOpen] = useState(false);

  const isCashier = authUser?.role === "cashier";
  const needsActiveMenu = pathRequiresActiveMenu(pathname);
  const isBillingRoute = pathname === "/dashboard/billing" || pathname.startsWith("/dashboard/billing/");
  const subscriptionBlocked =
    authed &&
    authUser?.role === "owner" &&
    !isCashier &&
    planUser &&
    !isEntitled(planUser);

  useEffect(() => {
    if (!authed || !authResolved) return;
    if (isCashier || authUser?.role !== "owner") return;
    if (isBillingRoute) return;
    if (!isEntitled(planUser)) {
      router.replace("/dashboard/billing?reason=expired");
    }
  }, [authed, authResolved, authUser?.role, isBillingRoute, isCashier, planUser, router]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const aiOnboardParam = searchParams?.get("aiOnboard");
    if (aiOnboardParam === "photo" || aiOnboardParam === "voice") {
      setAiOnboardingInitialMode(aiOnboardParam);
      setQueryAiOnboardOpen(true);
      
      // Clean up the URL search params so the modal doesn't re-open on refresh or navigation
      const url = new URL(window.location.href);
      url.searchParams.delete("aiOnboard");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
  }, [searchParams, mounted]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!authUser?.id) return;
    hydrate();
  }, [authUser?.id, hydrate]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    hydrateUx();
  }, [hydrateUx]);

  const hasActiveMenu = Boolean(hydrated && activeMenu?.id);
  const isMallRestaurant = Boolean(hasActiveMenu && activeMenu?.is_mall_restaurant);
  const activeMall = isMallRestaurant && Array.isArray(activeMenu?.malls) && activeMenu.malls.length > 0 ? activeMenu.malls[0] : null;

  useEffect(() => {
    if (!authed || !hasActiveMenu || !activeMenu?.is_mall_restaurant) return;
    if (isCashier) {
      router.replace("/tenant-dashboard/orders");
      return;
    }
    if (authUser?.role === "owner" && pathname?.startsWith("/dashboard")) {
      router.replace("/tenant-dashboard");
    }
  }, [authed, hasActiveMenu, activeMenu?.is_mall_restaurant, activeMenu?.id, isCashier, authUser?.role, pathname, router]);

  // Mall restaurant owners use /tenant-dashboard instead of the main dashboard shell.

  const menuItemCount = useMenuStore((s) => (Array.isArray(s.items) ? s.items.length : 0));
  const fetchMenu = useMenuStore((s) => s.fetchMenu);

  useEffect(() => {
    if (!mounted) return;
    const ok = isAuthenticated();
    if (!ok) {
      const nextPath = pathname?.startsWith("/dashboard") ? pathname : "/dashboard";
      router.replace(`/auth/login?next=${encodeURIComponent(nextPath)}`);
    }
    setAuthed(ok);
    setAuthResolved(true);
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

    if (!authed) return;
    (async () => {
      try {
        const json = await menuApi.getMe();
        const nextUser = json?.data?.user ?? null;
        if (nextUser) {
          setAuthUser(nextUser);
          setAuthUserState(nextUser);
          if (nextUser.role === "mall_owner") {
            router.replace("/mall-dashboard");
            return;
          }
          setFromApiUser(nextUser);
          const patch = subscriptionPatchFromApiUser(nextUser);
          if (patch) {
            setAuthUser({ ...nextUser, ...patch });
          }
        }
      } catch {
        // keep cached user if /auth/me is temporarily unavailable
      }
    })();
  }, [authed, setFromApiUser, router]);

  const loadMenus = useCallback(async () => {
    if (!authed) {
      setMenus([]);
      setMenusLoaded(false);
      setMenusError("");
      return;
    }
    if (isBillingRoute && subscriptionBlocked) {
      setMenus([]);
      setMenusLoaded(true);
      setMenusError("");
      return;
    }
    setMenusError("");
    try {
      const res = await menuApi.listMenus();
      const freshMenus = res?.data ?? [];
      setMenus(freshMenus);
    } catch (e) {
      setMenusError(e?.message || t("gate.loadError"));
    } finally {
      setMenusLoaded(true);
    }
  }, [authed, t, isBillingRoute, subscriptionBlocked]);

  useEffect(() => {
    if (!menusLoaded || !hydrated) return;
    const current = useMenuContext.getState().activeMenu;
    if (!current?.id) return;

    if (!menus.length) {
      clearActiveMenu();
      didAutoSelectRef.current = false;
      return;
    }

    const freshActive = menus.find((m) => String(m.id) === String(current.id));
    if (!freshActive) {
      clearActiveMenu();
      didAutoSelectRef.current = false;
      return;
    }

    const stripSettings = (menu) => {
      if (!menu || typeof menu !== "object") return menu;
      const { settings: _settings, ...rest } = menu;
      return rest;
    };

    if (JSON.stringify(stripSettings(freshActive)) !== JSON.stringify(stripSettings(current))) {
      setActiveMenu({
        ...freshActive,
        settings: current.settings ?? freshActive.settings,
      });
    }
  }, [menusLoaded, hydrated, menus, setActiveMenu, clearActiveMenu]);

  useEffect(() => {
    // Re-load menus after login / route changes, so the layout stays reactive.
    loadMenus();
  }, [pathname, loadMenus]);

  const activeMenuName = activeMenu?.name || t("dash.switchMenu.placeholder");
  const isPlatformAdminUser = isPlatformAdmin(authUser);
  const isSalesUser = authUser?.role === "sales_rep" || authUser?.role === "sales_manager";
  const [actingOwnerId, setActingOwnerIdState] = useState("");

  useEffect(() => {
    if (!isSalesUser) return;
    const fromQuery = String(searchParams?.get("ownerId") || "").trim();
    if (fromQuery === "clear") {
      clearActingOwnerId();
      setActingOwnerIdState("");
      return;
    }
    if (/^\d+$/.test(fromQuery)) {
      setActingOwnerId(fromQuery);
      setActingOwnerIdState(fromQuery);
      return;
    }
    setActingOwnerIdState(getActingOwnerId());
  }, [isSalesUser, searchParams]);

  const salesClientsPath = authUser?.role === "sales_manager" ? "/sales/clients" : "/rep/clients";
  const showSalesClientGate = Boolean(isSalesUser && !actingOwnerId);

  useEffect(() => {
    if (!hasActiveMenu) return;
    if (isBillingRoute && subscriptionBlocked) return;
    void fetchMenu();
  }, [hasActiveMenu, fetchMenu, activeMenu?.id, isBillingRoute, subscriptionBlocked]);

  useEffect(() => {
    const next = resolveNavGroupFromRoute(pathname, searchParams, { isCashier });
    setExpandedNavGroupId(next);
  }, [pathname, searchParams, isCashier, setExpandedNavGroupId]);

  const taskNavSections = useMemo(() => {
    const sections = buildDashboardTaskNavSchema({ t, isCashier, activeMenu });
    if (hasActiveMenu) return sections;
    return sections
      .map((section) => ({
        ...section,
        items: section.items.filter((it) => !it.requiresMenu),
      }))
      .filter((section) => section.items.length > 0);
  }, [t, isCashier, hasActiveMenu, activeMenu]);

  useEffect(() => {
    if (!needsActiveMenu || !menusLoaded) return;
    if (menus.length > 0) return;
    const allowed =
      pathname === "/dashboard" ||
      pathname === "/dashboard/create" ||
      pathname === "/dashboard/menus";
    if (allowed) return;
    router.replace("/dashboard");
  }, [needsActiveMenu, menusLoaded, menus.length, pathname, router]);

  const emphasizeMyMenu = Boolean(hasActiveMenu && menuItemCount === 0 && !isCashier);
  const dimOtherGroups = emphasizeMyMenu;

  const currentUserId = authUser?.id ? String(authUser.id) : "";
  const aiOnboardingDone = currentUserId ? Boolean(aiOnboardingDoneByUser?.[currentUserId]) : false;
  const onboardingStateRaw = currentUserId ? onboardingByUser?.[currentUserId] : null;
  const onboardingState = {
    entryChosen: onboardingStateRaw?.entryChosen || null,
    aiCompleted: Boolean(onboardingStateRaw?.aiCompleted || aiOnboardingDone),
    wizardStarted: Boolean(onboardingStateRaw?.wizardStarted),
    wizardCompleted: Boolean(onboardingStateRaw?.wizardCompleted),
    published: Boolean(onboardingStateRaw?.published),
  };
  const authOnboardingCompleted = currentUserId ? Boolean(authOnboardingCompletedByUser?.[currentUserId]) : false;
  const onboardingDone = onboardingState.aiCompleted || onboardingState.wizardCompleted || onboardingState.published;
  const pendingAiMenuSetup = Boolean(
    currentUserId &&
      !isCashier &&
      !onboardingState.aiCompleted &&
      (queryAiOnboardOpen || onboardingState.entryChosen === "ai"),
  );
  const shouldShowEntryChoice = Boolean(
    mounted &&
      hydrated &&
      authed &&
      currentUserId &&
      !isCashier &&
      !authOnboardingCompleted &&
      !onboardingDone &&
      !onboardingState.entryChosen,
  );
  const shouldRenderEntryChoice = shouldShowEntryChoice;
  const shouldShowAiOnboarding = Boolean(mounted && hydrated && authed && pendingAiMenuSetup);
  const roleLabel = isPlatformAdminUser
    ? t("admin.role.platformAdmin")
    : authUser?.role === "mall_owner"
      ? t("dash.role.mallOwner")
      : isCashier
        ? t("dash.role.cashier")
        : t("dash.role.owner");

  const menuOptions = useMemo(() => {
    return (menus ?? []).map((m) => ({
      id: Number(m.id),
      name: String(m.name || `Menu #${m.id}`),
      raw: m,
    }));
  }, [menus]);

  const didAutoSelectRef = useRef(false);
  const pickActiveMenu = useCallback((option) => {
    if (!option?.raw) return;
    setActiveMenu(option.raw);
    pushToast({ title: t("toast.menuSelected"), message: option.name, variant: "success" });
    const targetPath = pathname?.startsWith("/dashboard") ? pathname : "/dashboard/menu";
    router.push(targetPath || "/dashboard/menu");
  }, [pathname, pushToast, router, setActiveMenu, t]);

  const finishAuthOnboardingFlow = useCallback(() => {
    if (!currentUserId) return;
    markOnboardingStepFor(currentUserId, "aiCompleted", true);
    markOnboardingStepFor(currentUserId, "wizardCompleted", true);
    setAuthOnboardingCompletedFor(currentUserId, true);
  }, [currentUserId, markOnboardingStepFor, setAuthOnboardingCompletedFor]);

  const markAiOnboardingDoneForUser = useCallback(() => {
    if (!currentUserId) return;
    completeAiOnboardingFor(currentUserId);
    finishAuthOnboardingFlow();
    setQueryAiOnboardOpen(false);
  }, [completeAiOnboardingFor, currentUserId, finishAuthOnboardingFlow]);

  const handleSkipAiOnboarding = useCallback(() => {
    if (aiOnboardingBusy) return;
    markAiOnboardingDoneForUser();
    setQueryAiOnboardOpen(false);
    pushToast({
      title: t("ai.onboarding.skippedTitle"),
      message: t("ai.onboarding.skippedMsg"),
      variant: "default",
    });
  }, [aiOnboardingBusy, markAiOnboardingDoneForUser, pushToast, t]);

  const createMenuFromAiCatalog = useCallback(async (catalog, options = {}) => {
    let createdMenuId = null;
    try {
      let resultMenu;
      if (activeMenu?.id) {
        resultMenu = await importAiCatalogToMenu(activeMenu.id, catalog, {
          ...options,
          existingMenu: activeMenu,
        });
      } else {
        resultMenu = await persistAiCatalogAsMenu(catalog, {
          ...options,
          defaultMenuName: t("ai.onboarding.defaultMenuName"),
        });
        createdMenuId = resultMenu.id;
      }
      markAiOnboardingDoneForUser();
      setActiveMenu(resultMenu);
      pushToast({
        title: t("ai.onboarding.successTitle"),
        message:
          (Number(catalog?.estimatedCount) || 0) > 0
            ? t("ai.onboarding.successEstimatedMsg", {
                name: resultMenu.name || t("common.menu"),
                count: Number(catalog?.estimatedCount) || 0,
              })
            : resultMenu.name || t("common.menu"),
        variant: "success",
      });
      router.push("/dashboard/menu");
      router.refresh();
    } catch (e) {
      if (createdMenuId) {
        try {
          await menuApi.deleteMenu(createdMenuId);
        } catch {
          // ignore rollback failure
        }
      }
      pushToast({
        title: t("ai.onboarding.errorTitle"),
        message: e?.message || t("ai.onboarding.errorMsg"),
        variant: "danger",
      });
    }
  }, [activeMenu, markAiOnboardingDoneForUser, pushToast, router, setActiveMenu, t]);

  const handleAiOnboardingSubmit = useCallback(async (transcript) => {
    if (!transcript || aiOnboardingBusy) return;
    setAiOnboardingBusy(true);
    try {
      const parsedJson = await parseAiWithFallback(
        (nextTranscript) =>
          menuApi.parseMenuWithAi({
            transcript: nextTranscript,
            locale: isAr ? "ar" : "en",
          }),
        { transcript, locale: isAr ? "ar" : "en" },
      );
      const normalized = normalizeAiCatalog(parsedJson?.data, { transcript, locale: isAr ? "ar" : "en" });
      await createMenuFromAiCatalog(normalized);
    } catch (e) {
      pushToast({
        title: t("ai.onboarding.errorTitle"),
        message: e?.message || t("ai.onboarding.errorMsg"),
        variant: "danger",
      });
    } finally {
      setAiOnboardingBusy(false);
    }
  }, [aiOnboardingBusy, createMenuFromAiCatalog, isAr, pushToast, t]);

  const handleAiOnboardingPhotoSubmit = useCallback(async (files, hint = "") => {
    if (!Array.isArray(files) || files.length === 0 || aiOnboardingBusy) return;
    setAiOnboardingBusy(true);
    try {
      const form = new FormData();
      for (const file of files.slice(0, 6)) form.append("images", file);
      if (hint) form.set("hint", hint);
      form.set("locale", isAr ? "ar" : "en");
      const parsedJson = await menuApi.parseMenuPhotoWithAi(form);
      const normalized = normalizeAiCatalog(parsedJson?.data, { transcript: hint, locale: isAr ? "ar" : "en" });
      if (!normalized.categories.length) throw new Error(t("ai.onboarding.err.emptyCatalog"));
      setQueryAiOnboardOpen(false);
      setAiReviewDraft(normalized);
      setAiReviewOpen(true);
    } catch (e) {
      pushToast({
        title: t("ai.onboarding.errorTitle"),
        message: e?.message || t("ai.onboarding.errorMsg"),
        variant: "danger",
      });
    } finally {
      setAiOnboardingBusy(false);
    }
  }, [aiOnboardingBusy, isAr, pushToast, t]);

  const submitAiReview = useCallback(async (reviewDraft) => {
    if (aiReviewBusy) return;
    setAiReviewBusy(true);
    try {
      await createMenuFromAiCatalog(reviewDraft, {
        source: "gemini-vision",
        applyIdentity: reviewDraft?.applyIdentity,
        attachPlaceholderImages: reviewDraft?.attachPlaceholderImages !== false,
      });
      setAiReviewOpen(false);
      setAiReviewDraft(null);
    } finally {
      setAiReviewBusy(false);
    }
  }, [aiReviewBusy, createMenuFromAiCatalog]);

  /** Once per session, if user has menus but none active, pick last-used or first. */
  useEffect(() => {
    if (activeMenu?.id) didAutoSelectRef.current = true;
  }, [activeMenu?.id]);

  useEffect(() => {
    if (!menus?.length) didAutoSelectRef.current = false;
  }, [menus?.length]);

  useEffect(() => {
    if (!menusLoaded || !authed || !hydrated) return;
    if (activeMenu?.id) return;
    if (!menus?.length) return;
    if (didAutoSelectRef.current) return;
    let lastId = null;
    try {
      const userId = authUser?.id ? String(authUser.id) : "";
      lastId = userId ? window.localStorage.getItem(`safrah_last_menu_id_v1_${userId}`) : null;
    } catch {
      // ignore
    }
    const found = lastId ? menuOptions.find((o) => String(o.id) === String(lastId)) : null;
    setActiveMenu((found || menuOptions[0]).raw);
    didAutoSelectRef.current = true;
  }, [menusLoaded, authed, hydrated, activeMenu?.id, menus?.length, menuOptions, setActiveMenu, authUser?.id]);

  const isEditorFullscreen = pathname?.startsWith("/dashboard/menu/editor");
  const cashierAllowedPath =
    pathname?.startsWith("/dashboard/orders") ||
    pathname?.startsWith("/dashboard/menu/catalog") ||
    pathname === "/dashboard/menu" ||
    pathname?.startsWith("/dashboard/menu/items") ||
    pathname?.startsWith("/dashboard/support") ||
    pathname?.startsWith("/dashboard/account");
  const cashierBlocked = isCashier && !cashierAllowedPath;

  const showActiveMenuGate = Boolean(needsActiveMenu && hydrated && !activeMenu?.id);
  const showLayoutQuickActions = pathname !== "/dashboard";

  if (!authResolved) {
    return (
      <div className="min-h-dvh bg-paper px-4 py-6">
        <div className="mx-auto max-w-7xl">
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  if (!authed) return null;

  return (
    <div className="min-h-dvh overflow-x-clip bg-paper text-ink" dir={isAr ? "rtl" : "ltr"}>
      {!isEditorFullscreen ? (
        <>
          {mobileNavOpen ? (
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
              onClick={() => setMobileNavOpen(false)}
            />
          ) : null}

          {/* Mobile sidebar */}
          <aside
            id="dashboard-mobile-sidebar"
            className={cn(
              "fixed inset-y-0 z-50 w-[20rem] max-w-[85vw] border-black/5 bg-white/95 shadow-card backdrop-blur transition-all duration-200 ease-out md:hidden",
              isAr
                ? "end-0 border-s"
                : "start-0 border-e",
              mobileNavOpen
                ? "visible translate-x-0 opacity-100 pointer-events-auto"
                : isAr
                  ? "invisible translate-x-full opacity-0 pointer-events-none"
                  : "invisible -translate-x-full opacity-0 pointer-events-none",
            )}
            aria-hidden={!mobileNavOpen}
          >
        <div className="flex h-14 items-center justify-between px-4">
          <div className="min-w-0">
            <BrandLogo isAr={isAr} className="max-h-8" />
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="truncate text-xs text-ash">{t("dash.dashboard")}</span>
              <span className="inline-flex shrink-0 items-center rounded-full border border-black/5 bg-mist px-2 py-0.5 text-[10px] font-semibold text-graphite">
                {roleLabel}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="inline-flex h-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-ash hover:bg-mist"
            aria-label={t("dash.sidebar.close")}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="px-4 pb-4 pt-2">
          <ActiveMenuInteractiveBox
            activeMenuName={activeMenuName}
            hasActiveMenu={hasActiveMenu}
            menuOptions={menuOptions}
            activeMenu={activeMenu}
            pickActiveMenu={pickActiveMenu}
            router={router}
            t={t}
            isAr={isAr}
            showHint={false}
          />
        </div>
        <nav className="px-2 pb-4">
          {authed ? (
            <div className="space-y-4">
              <DashboardTaskNav
                sections={taskNavSections}
                pathname={pathname}
                searchParams={searchParams}
                hasActiveMenu={hasActiveMenu}
                planUser={planUser}
                menuOptions={menuOptions}
                activeMenu={activeMenu}
                pickActiveMenu={pickActiveMenu}
                router={router}
                t={t}
                isAr={isAr}
                isCashier={isCashier}
                expandedNavGroupId={expandedNavGroupId}
                toggleNavAccordion={toggleNavAccordion}
                emphasizeMyMenu={emphasizeMyMenu}
                dimOtherGroups={dimOtherGroups}
              />

              <div className="mt-2 border-t border-black/6 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    router.push("/auth/logout");
                  }}
                  className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-start text-sm font-medium text-graphite transition hover:bg-black/[0.035] hover:text-ink"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ash transition group-hover:bg-black/[0.04] group-hover:text-graphite">
                    <SidebarIcon name="logout" className="h-[17px] w-[17px]" />
                  </span>
                  {t("dash.logout")}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <NavItem href="/auth/login" icon="settings" label={t("landing.cta.login")} active={pathname?.startsWith("/auth/login")} />
            </div>
          )}
        </nav>
          </aside>
        </>
      ) : null}

      <div className={cn(isEditorFullscreen ? "" : "md:flex")}>
        {/* Desktop sidebar */}
        {!isEditorFullscreen ? (
        <aside className="hidden w-[17.5rem] shrink-0 border-e border-black/5 bg-gradient-to-b from-white via-white to-paper/60 md:block">
          <div className="flex h-16 items-center px-6">
            <div className="min-w-0">
              <div className="truncate">
                <BrandLogo isAr={isAr} className="max-h-8" />
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="truncate text-xs text-ash">{t("dash.dashboard")}</span>
                <span className="inline-flex shrink-0 items-center rounded-full border border-black/5 bg-mist px-2 py-0.5 text-[10px] font-semibold text-graphite">
                  {roleLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="px-6 pb-4">
            <ActiveMenuInteractiveBox
              activeMenuName={activeMenuName}
              hasActiveMenu={hasActiveMenu}
              menuOptions={menuOptions}
              activeMenu={activeMenu}
              pickActiveMenu={pickActiveMenu}
              router={router}
              t={t}
              isAr={isAr}
              showHint={true}
            />
          </div>

          <nav className="px-3 pb-6">
            {authed ? (
              <div className="space-y-4">
                <DashboardTaskNav
                  sections={taskNavSections}
                  pathname={pathname}
                  searchParams={searchParams}
                  hasActiveMenu={hasActiveMenu}
                  planUser={planUser}
                  menuOptions={menuOptions}
                  activeMenu={activeMenu}
                  pickActiveMenu={pickActiveMenu}
                  router={router}
                  t={t}
                  isAr={isAr}
                  isCashier={isCashier}
                  expandedNavGroupId={expandedNavGroupId}
                  toggleNavAccordion={toggleNavAccordion}
                  emphasizeMyMenu={emphasizeMyMenu}
                  dimOtherGroups={dimOtherGroups}
                />

                <div className="mt-2 border-t border-black/6 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/auth/logout");
                    }}
                    className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-start text-sm font-medium text-graphite transition hover:bg-black/[0.035] hover:text-ink"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ash transition group-hover:bg-black/[0.04] group-hover:text-graphite">
                      <SidebarIcon name="logout" className="h-[17px] w-[17px]" />
                    </span>
                    {t("dash.logout")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <NavItem href="/auth/login" icon="settings" label={t("landing.cta.login")} active={pathname?.startsWith("/auth/login")} />
              </div>
            )}
          </nav>
        </aside>
        ) : null}

        {/* Main column */}
        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-30 border-b border-black/5 bg-white/90 backdrop-blur">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-3 py-3 lg:h-16 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:py-0">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {!isEditorFullscreen ? (
                    <button
                      type="button"
                      onClick={() => setMobileNavOpen(true)}
                      className="inline-flex h-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-graphite hover:bg-mist md:hidden"
                      aria-expanded={mobileNavOpen}
                      aria-controls="dashboard-mobile-sidebar"
                      aria-label={t("dash.sidebar.open")}
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                        <path
                          d="M4 7h16M4 12h16M4 17h16"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  ) : null}

                  <div className="flex-1" />

                  {/* Compact actions: tablet / mobile */}
                  {authed && menusLoaded ? (
                    <div className="flex shrink-0 items-center gap-2 lg:hidden">
                      {hasActiveMenu ? <RestaurantOpenToggle t={t} compact /> : null}
                      {hasActiveMenu && activeMenu?.slug ? (
                        <Link
                          href={`/${activeMenu.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("dash.nav.preview")}
                          className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-black/5 bg-white text-graphite transition hover:bg-mist"
                        >
                          <Icon name="eye" />
                        </Link>
                      ) : null}
                      <details className="relative group z-20">
                        <summary className="flex h-11 min-h-[44px] min-w-[44px] cursor-pointer list-none items-center justify-center rounded-xl border border-black/5 bg-white text-sm font-semibold text-ink shadow-sm transition hover:bg-mist [&::-webkit-details-marker]:hidden">
                          <span className="sr-only">{t("dash.header.moreMenu")}</span>
                          <svg viewBox="0 0 24 24" className="h-5 w-5 text-graphite" fill="none" aria-hidden="true">
                            <circle cx="5" cy="12" r="1.5" fill="currentColor" />
                            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                            <circle cx="19" cy="12" r="1.5" fill="currentColor" />
                          </svg>
                        </summary>
                        <div className="absolute end-0 top-full z-50 mt-2 w-[min(calc(100vw-2rem),18rem)] rounded-2xl border border-black/10 bg-white p-2 shadow-card">
                          <div className="flex flex-col gap-1 pt-1">
                             {isPlatformAdminUser ? (
                               <Link
                                 href="/admin"
                                 className="rounded-xl px-3 py-2.5 text-sm font-semibold text-brand hover:bg-mist"
                                 onClick={() => setMobileNavOpen(false)}
                               >
                                 {t("dash.platformAdmin.open")}
                               </Link>
                             ) : null}
                             {authUser?.role === "mall_owner" ? (
                               <Link
                                 href="/mall-dashboard"
                                 className="rounded-xl px-3 py-2.5 text-sm font-semibold text-brand hover:bg-mist"
                                 onClick={() => setMobileNavOpen(false)}
                               >
                                 {t("dash.mallDashboard.open")}
                               </Link>
                             ) : null}
                            <div className="border-t border-black/5 px-2 pt-2">
                              <LanguageToggle variant="segmented" className="w-full justify-center" />
                            </div>
                          </div>
                        </div>
                      </details>
                    </div>
                  ) : (
                    <div className="lg:hidden">
                      <LanguageToggle variant="icon" />
                    </div>
                  )}
                </div>

                {authed && menusLoaded ? (
                  <>
                    <div className="hidden min-w-0 flex-wrap items-center justify-end gap-2.5 lg:flex lg:shrink-0">
                      {hasActiveMenu ? <RestaurantOpenToggle t={t} /> : null}
                      {hasActiveMenu ? (
                        <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-mist px-3 py-1.5">
                          <span className="text-[11px] font-semibold text-ash">{t("dash.activeMenu")}:</span>
                          <span className="text-xs font-bold text-ink truncate max-w-[120px]">{activeMenuName}</span>
                          {activeMenu?.mode ? (
                            <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand uppercase">
                              {t(`settings.mode.${activeMenu.mode}`) || activeMenu.mode}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {isPlatformAdminUser ? (
                        <Link
                          href="/admin"
                          className="inline-flex shrink-0 items-center rounded-xl border border-brand/25 bg-brand/5 px-3 py-2 text-xs font-semibold text-brand transition hover:bg-brand/10"
                        >
                          {t("dash.platformAdmin.open")}
                        </Link>
                      ) : null}
                      {authUser?.role === "mall_owner" ? (
                        <Link
                          href="/mall-dashboard"
                          className="inline-flex shrink-0 items-center rounded-xl border border-brand/25 bg-brand/5 px-3 py-2 text-xs font-semibold text-brand transition hover:bg-brand/10"
                        >
                          {t("dash.mallDashboard.open")}
                        </Link>
                      ) : null}

                      {hasActiveMenu && activeMenu?.slug ? (
                        <Link
                          href={`/${activeMenu.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-black/5 bg-white px-4 text-xs font-semibold text-graphite transition shadow-sm hover:bg-mist"
                        >
                          <Icon name="eye" className="h-3.5 w-3.5" />
                          <span>{t("dash.sidebar.items.watchMenu") || "مشاهدة القائمة"}</span>
                        </Link>
                      ) : null}
                      <LanguageToggle variant="icon" />
                    </div>
                  </>
                ) : (
                  <div className="flex justify-end">
                    <LanguageToggle variant="icon" />
                  </div>
                )}
              </div>
            </div>
          </header>

          {hasActiveMenu ? (
            <div className="border-b border-brand/20 bg-brand/10 px-4 py-2.5 text-center text-sm font-medium text-ink md:hidden">
              {t("dash.editingBanner", { name: activeMenuName })}
            </div>
          ) : null}

          {/* Page content */}
          <main className={cn("mx-auto px-4 py-6 sm:px-6 lg:px-8", isEditorFullscreen ? "max-w-none" : "max-w-7xl")}>
            <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-soft sm:p-6">
              {isMallRestaurant ? (
                <Card className="border-none shadow-none text-center py-10">
                  <CardHeader className="px-0 pt-0">
                    <div className="text-xl font-bold tracking-tight text-ink">
                      {t("tenant.boundary.title")}
                    </div>
                    <div className="mt-2 text-sm text-ash max-w-md mx-auto">
                      {t("tenant.boundary.desc")}
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-0 mt-6">
                    <Button onClick={() => router.push("/tenant-dashboard")} className="mx-auto">
                      {t("tenant.boundary.cta")}
                    </Button>
                  </CardContent>
                </Card>
              ) : showSalesClientGate ? (
                <Card className="border-none shadow-none">
                  <CardHeader className="px-0 pt-0">
                    <div className="text-base font-semibold tracking-tight text-ink">
                      {t("sales.dashboard.pickClient.title")}
                    </div>
                    <div className="mt-1 text-sm text-ash">
                      {t("sales.dashboard.pickClient.desc")}
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-0">
                    <Button onClick={() => router.push(salesClientsPath)}>
                      {t("sales.dashboard.pickClient.cta")}
                    </Button>
                  </CardContent>
                </Card>
              ) : showActiveMenuGate ? (
                <Card className="border-none shadow-none">
                  <CardHeader className="px-0 pt-0">
                    <div className="text-base font-semibold tracking-tight text-ink">
                      {t("gate.title")}
                    </div>
                    <div className="mt-1 text-sm text-ash">
                      {t("gate.desc")}
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-0">
                    {menusError ? (
                      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {menusError}
                      </div>
                    ) : null}

                    {!menusLoaded ? (
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <Skeleton className="h-24" />
                        <Skeleton className="h-24" />
                        <Skeleton className="h-24" />
                      </div>
                    ) : null}

                    {menusLoaded && menuOptions.length === 0 ? (
                      <div className="mt-4 rounded-2xl border border-black/10 bg-white p-5 shadow-soft">
                        <div className="text-sm font-semibold text-ink">{t("gate.noMenus.title")}</div>
                        <div className="mt-1 text-sm text-ash">
                          {t("gate.noMenus.desc")}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <MenuPhotoAiLauncher className="min-h-11" onCreated={() => loadMenus()} />
                          <Button
                            onClick={() => router.push("/dashboard/create")}
                            className="min-h-11"
                            variant="secondary"
                          >
                            {t("gate.noMenus.cta")}
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {menusLoaded && menuOptions.length > 0 ? (
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {menuOptions.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                              setActiveMenu(o.raw);
                              pushToast({ title: t("toast.menuSelected"), message: o.name, variant: "success" });
                            }}
                            className="group rounded-2xl border border-black/10 bg-white p-4 text-start shadow-soft transition hover:-translate-y-0.5 hover:border-silver hover:shadow-card"
                          >
                            <div className="truncate text-sm font-semibold text-ink">
                              {o.name}
                            </div>
                            <div className="mt-1 text-xs text-ash">{t("gate.selectHint")}</div>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => router.push("/dashboard/create")}
                          className="rounded-2xl border border-dashed border-silver bg-white p-4 text-start shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
                        >
                          <div className="text-sm font-semibold text-ink">{t("gate.createNew")}</div>
                          <div className="mt-1 text-xs text-ash">{t("gate.createNew.hint")}</div>
                        </button>
                      </div>
                    ) : null}

                    <div className="pt-4">
                      <Button
                        variant="ghost"
                        onClick={() => {
                          clearActiveMenu();
                          router.push("/dashboard");
                        }}
                      >
                        {t("gate.back")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

              ) : cashierBlocked ? (
                <Card className="border-none shadow-none">
                  <CardHeader className="px-0 pt-0">
                    <div className="text-base font-semibold tracking-tight text-ink">
                      {t("dash.accessRestricted.title")}
                    </div>
                    <div className="mt-1 text-sm text-ash">
                      {t("dash.accessRestricted.desc")}
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-0">
                    <Button onClick={() => router.push("/dashboard/orders")}>{t("dash.accessRestricted.cta")}</Button>
                  </CardContent>
                </Card>
              ) : subscriptionBlocked && !isBillingRoute ? (
                <SubscriptionPaywall reason="expired" />
              ) : (
                <>
                  {showLayoutQuickActions ? (
                    <DashboardQuickActions pathname={pathname} hasActiveMenu={hasActiveMenu} isCashier={isCashier} />
                  ) : null}
                  {!isBillingRoute && authUser?.role === "owner" && !isCashier ? (
                    <TrialBanner className="mb-4" />
                  ) : null}
                  {children}
                </>
              )}
            </div>
          </main>
        </div>
      </div>
      <Modal
        open={shouldRenderEntryChoice}
        onClose={() => {}}
        title={t("onboarding.entry.title")}
        description={t("onboarding.entry.desc")}
      >
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              type="button"
              onClick={() => {
                if (!currentUserId) return;
                setAiOnboardingInitialMode("photo");
                setOnboardingEntryFor(currentUserId, "ai");
                setQueryAiOnboardOpen(true);
              }}
            >
              {t("onboarding.entry.photo.cta")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                if (!currentUserId) return;
                setAiOnboardingInitialMode("voice");
                setOnboardingEntryFor(currentUserId, "ai");
                setQueryAiOnboardOpen(true);
              }}
            >
              {t("onboarding.entry.voiceText.cta")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="sm:col-span-2"
              onClick={() => {
                if (!currentUserId) return;
                setOnboardingEntryFor(currentUserId, "wizard");
                markOnboardingStepFor(currentUserId, "wizardStarted", true);
                pushToast({
                  title: t("onboarding.entry.wizard.title"),
                  message: t("onboarding.entry.wizard.toast"),
                  variant: "default",
                });
                router.push("/dashboard/create");
              }}
            >
              {t("onboarding.entry.wizard.cta")}
            </Button>
          </div>
          <div className="rounded-xl border border-black/5 bg-paper px-3 py-2 text-xs text-ash">
            {t("onboarding.entry.hint")}
          </div>
        </div>
      </Modal>
      <AiMenuOnboardingModal
        open={shouldShowAiOnboarding || queryAiOnboardOpen}
        busy={aiOnboardingBusy}
        initialMode={aiOnboardingInitialMode}
        onSkip={handleSkipAiOnboarding}
        onSubmitTranscript={handleAiOnboardingSubmit}
        onSubmitPhotos={handleAiOnboardingPhotoSubmit}
      />
      {aiReviewOpen ? (
        <AiCatalogReviewModal
          key={`onboarding-review-${String(aiReviewDraft?.menuNameSuggestion || "")}-${Number(aiReviewDraft?.categories?.length || 0)}`}
          open={aiReviewOpen}
          busy={aiReviewBusy}
          catalog={aiReviewDraft}
          title={t("ai.review.title")}
          description={t("ai.review.desc")}
          copy={{
            menuName: t("ai.review.menuName"),
            applyIdentity: t("ai.review.applyIdentity"),
            attachPlaceholderImages: t("ai.review.attachPlaceholderImages"),
            primaryColor: t("ai.review.primaryColor"),
            secondaryColor: t("ai.review.secondaryColor"),
            accentColor: t("ai.review.accentColor"),
            fontFamily: t("ai.review.fontFamily"),
            removeCategory: t("ai.review.removeCategory"),
            removeItem: t("ai.review.removeItem"),
            cancel: t("common.cancel"),
            confirm: t("ai.review.confirmCreate"),
          }}
          onClose={() => {
            if (aiReviewBusy) return;
            setAiReviewOpen(false);
            setAiReviewDraft(null);
          }}
          onConfirm={submitAiReview}
        />
      ) : null}
      <OnboardingTour disabled={shouldRenderEntryChoice || shouldShowAiOnboarding || aiOnboardingBusy} />
      <PlaceholderImagesLoadingHost />
      <AyanFloatingButton
        audience={isCashier ? "cashier" : "owner"}
        menuId={activeMenu?.id ?? null}
        menuName={activeMenu?.name ?? ""}
      />
    </div>
  );
}

function DashboardLayoutFallback() {
  return (
    <div className="min-h-dvh bg-paper px-4 py-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={<DashboardLayoutFallback />}>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
