"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { isAuthenticated } from "../../lib/auth";
import { useMenuContext } from "../../store/menuContext";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { cn } from "../../components/ui/cn";
import { useToastStore } from "../../components/ui/toastStore";
import { menuApi } from "../../features/menu/menu.api";
import { useUserPlanStore } from "../../store/userPlanStore";
import { canAccessFeature } from "../../lib/permissions";
import { useI18n } from "../../lib/i18n/useI18n";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import { Modal } from "../../components/ui/Modal";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import OnboardingTour from "../../components/dashboard/OnboardingTour";
import { getAuthUser, setAuthUser } from "../../lib/authSession";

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
        <path d="M3 12h10m0 0-3-3m3 3-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Preview lives at `/dashboard/menu` only; deeper routes should not highlight it. */
function isNavItemActive(pathname, href) {
  if (!pathname || !href) return false;
  if (pathname === href) return true;
  if (href === "/dashboard/menu") return false;
  return pathname.startsWith(`${href}/`);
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
        ? "bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950"
        : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10",
  );

  if (disabled) {
    return (
      <div className={cls} aria-disabled="true">
        <Icon name={icon} className={active ? "text-white dark:text-zinc-950" : ""} />
        <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
          {label}
          {locked ? <LockIcon className={active ? "text-white dark:text-zinc-950" : ""} /> : null}
        </span>
      </div>
    );
  }

  return (
    <Link href={href} onClick={onClick} className={cls}>
      <Icon name={icon} className={active ? "text-white dark:text-zinc-950" : ""} />
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
        {label}
        {locked ? <LockIcon className={active ? "text-white dark:text-zinc-950" : ""} /> : null}
      </span>
    </Link>
  );
}

function MenuSelect({ value, options, onChange, ariaLabel, placeholder }) {
  return (
    <div className="relative min-w-0 max-w-full sm:max-w-[min(220px,100%)]">
      <select
        value={value}
        onChange={onChange}
        className={cn(
          "h-11 min-h-[44px] w-full min-w-[180px] appearance-none rounded-xl border border-zinc-200 bg-white px-3 pe-9 text-sm text-zinc-900 shadow-sm outline-none transition sm:w-[220px]",
          "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
          "dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-white/10",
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
        className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
        fill="none"
        aria-hidden="true"
      >
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const pushToast = useToastStore((s) => s.push);
  const { t, isAr } = useI18n();

  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const clearActiveMenu = useMenuContext((s) => s.clearActiveMenu);

  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const uxMode = useDashboardUxStore((s) => s.mode);
  const setUxMode = useDashboardUxStore((s) => s.setMode);
  const hydrateUx = useDashboardUxStore((s) => s.hydrate);

  const [menus, setMenus] = useState([]);
  const [menusLoaded, setMenusLoaded] = useState(false);
  const [menusError, setMenusError] = useState("");
  const [mounted, setMounted] = useState(false);
  const [advancedConfirmOpen, setAdvancedConfirmOpen] = useState(false);
  const [authUser, setAuthUserState] = useState(null);

  const needsActiveMenu =
    (pathname?.startsWith("/dashboard/menu") || pathname?.startsWith("/dashboard/orders"));

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    hydrateUx();
  }, [hydrateUx]);

  const authed = mounted && isAuthenticated();
  const hasActiveMenu = Boolean(hydrated && activeMenu?.id);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/auth/login");
    }
  }, [router]);

  useEffect(() => {
    const cached = getAuthUser();
    if (cached) setAuthUserState(cached);

    if (!isAuthenticated()) return;
    (async () => {
      try {
        const json = await menuApi.getMe();
        const nextUser = json?.data?.user ?? null;
        if (nextUser) {
          setAuthUser(nextUser);
          setAuthUserState(nextUser);
        }
      } catch {
        // keep cached user if /auth/me is temporarily unavailable
      }
    })();
  }, []);

  const loadMenus = useCallback(async () => {
    if (!authed) {
      setMenus([]);
      setMenusLoaded(false);
      setMenusError("");
      return;
    }
    setMenusError("");
    try {
      const res = await menuApi.listMenus();
      setMenus(res?.data ?? []);
    } catch (e) {
      setMenusError(e?.message || t("gate.loadError"));
    } finally {
      setMenusLoaded(true);
    }
  }, [authed, t]);

  useEffect(() => {
    // Re-load menus after login / route changes, so the layout stays reactive.
    loadMenus();
  }, [pathname, loadMenus]);

  const activeMenuName = activeMenu?.name || t("dash.switchMenu.placeholder");
  const isCashier = authUser?.role === "cashier";
  const roleLabel = isCashier ? t("dash.role.cashier") : t("dash.role.owner");

  const menuOptions = useMemo(() => {
    return (menus ?? []).map((m) => ({
      id: Number(m.id),
      name: String(m.name || `Menu #${m.id}`),
      raw: m,
    }));
  }, [menus]);

  const didAutoSelectRef = useRef(false);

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
      lastId = window.localStorage.getItem("safrah_last_menu_id_v1");
    } catch {
      // ignore
    }
    const found = lastId ? menuOptions.find((o) => String(o.id) === String(lastId)) : null;
    setActiveMenu((found || menuOptions[0]).raw);
    didAutoSelectRef.current = true;
  }, [menusLoaded, authed, hydrated, activeMenu?.id, menus?.length, menuOptions, setActiveMenu]);

  const nav = useMemo(
    () => {
      const basicMenuItems = isCashier
        ? [
            { href: "/dashboard/menu/categories", icon: "menu", label: t("dash.nav.categories"), requiresMenu: true },
            { href: "/dashboard/menu/items", icon: "menu", label: t("dash.nav.items"), requiresMenu: true },
          ]
        : [
            { href: "/dashboard/menu/settings", icon: "settings", label: t("dash.nav.menuSettings"), requiresMenu: true },
            { href: "/dashboard/menu/categories", icon: "menu", label: t("dash.nav.categories"), requiresMenu: true },
            { href: "/dashboard/menu/items", icon: "menu", label: t("dash.nav.items"), requiresMenu: true },
            { href: "/dashboard/menu/appearance", icon: "palette", label: t("dash.nav.appearance"), requiresMenu: true },
            { href: "/dashboard/menu", icon: "menu", label: t("dash.nav.preview"), requiresMenu: true },
          ];
      const advancedOnlyItems = isCashier ? [] : [
        { href: "/dashboard/menu/editor", icon: "palette", label: t("dash.nav.editor"), requiresMenu: true },
        { href: "/dashboard/menu/qr", icon: "menu", label: t("dash.nav.qr"), requiresMenu: true },
      ];
      return isCashier ? [
        {
          title: t("dash.nav.menu"),
          items: basicMenuItems,
        },
        {
          title: t("dash.nav.orders"),
          items: [{ href: "/dashboard/orders", icon: "orders", label: t("dash.nav.liveOrders"), requiresMenu: true }],
        },
      ] : [
      {
        title: t("dash.nav.overview"),
        items: [
          { href: "/dashboard", icon: "home", label: t("dash.nav.menus") },
          {
            href: "/dashboard/analytics",
            icon: "orders",
            label: t("dash.nav.analytics"),
            requiresMenu: true,
            feature: "analytics",
          },
        ],
      },
      {
        title: t("dash.nav.menu"),
        items: uxMode === "advanced" ? [...basicMenuItems, ...advancedOnlyItems] : basicMenuItems,
      },
      {
        title: t("dash.nav.orders"),
        items: [{ href: "/dashboard/orders", icon: "orders", label: t("dash.nav.liveOrders"), requiresMenu: true }],
      },
      {
        title: t("dash.nav.settings"),
        items: [
          { href: "/dashboard/settings/staff", icon: "settings", label: t("dash.nav.staff") },
          { href: "/dashboard/billing", icon: "card", label: t("dash.nav.billing") },
          { href: "/dashboard/templates", icon: "palette", label: t("dash.nav.templates") },
          { href: "/dashboard/create", icon: "settings", label: t("dash.nav.createMenu") },
        ],
      },
    ];
    },
    [t, uxMode, isCashier],
  );

  const isAdvancedRoute =
    pathname?.startsWith("/dashboard/menu/editor") ||
    pathname?.startsWith("/dashboard/menu/appearance") ||
    pathname?.startsWith("/dashboard/menu/qr");
  const isEditorFullscreen = pathname?.startsWith("/dashboard/menu/editor");
  const cashierBlocked =
    isCashier &&
    !(pathname?.startsWith("/dashboard/orders") || pathname?.startsWith("/dashboard/menu/items") || pathname?.startsWith("/dashboard/menu/categories"));

  const showActiveMenuGate = Boolean(needsActiveMenu && hydrated && !activeMenu?.id);

  return (
    <div className="dark min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {!isEditorFullscreen ? (
        <>
          {/* Mobile nav toggle (CSS-only) */}
          <input id="dashboard-nav" type="checkbox" className="peer hidden" />

          {/* Mobile backdrop */}
          <label
            htmlFor="dashboard-nav"
            aria-hidden="true"
            className="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] peer-checked:block md:hidden"
          />

          {/* Mobile sidebar */}
          <aside
            className={cn(
              "fixed inset-y-0 z-50 w-80 border-zinc-200 bg-white/90 shadow-card backdrop-blur transition-transform duration-200 dark:border-white/10 dark:bg-zinc-950/80 md:hidden",
              isAr
                ? "end-0 border-s translate-x-full peer-checked:translate-x-0"
                : "start-0 border-e -translate-x-full peer-checked:translate-x-0",
            )}
          >
        <div className="flex h-14 items-center justify-between px-4">
          <div className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("dash.brand")}</div>
          <label
            htmlFor="dashboard-nav"
            className="inline-flex h-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/10"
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
          </label>
        </div>
        <div className="px-4 pb-4 pt-2">
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 shadow-soft dark:border-white/10 dark:bg-zinc-950">
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("dash.activeMenu")}</div>
            <div className="mt-1 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{activeMenuName}</div>
          </div>
        </div>
        <nav className="px-3 pb-4">
          {authed ? (
            <div className="space-y-4">
              {nav.map((section) => (
                <div key={section.title}>
                  <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    {section.title}
                  </div>
                  <div className="space-y-1">
                    {section.items.map((it) => {
                      const isActive = isNavItemActive(pathname, it.href);
                      const disabled = Boolean(it.requiresMenu && !hasActiveMenu);
                      const locked =
                        it.feature === "analytics" && !canAccessFeature(planUser, "analytics").allowed;
                      return (
                        <NavItem
                          key={it.href}
                          href={it.href}
                          icon={it.icon}
                          label={it.label}
                          active={isActive}
                          disabled={disabled}
                          locked={locked}
                          onClick={(e) => {
                            if (disabled) e.preventDefault();
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    router.push("/auth/logout");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10"
                >
                  <Icon name="logout" />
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
        <aside className="hidden w-72 shrink-0 border-e border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-950 md:block">
          <div className="flex h-16 items-center px-6">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-2xl bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950">
                S
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {t("dash.brand")}
                </div>
                <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">{t("dash.dashboard")}</div>
              </div>
            </div>
          </div>

          <div className="px-6 pb-4">
            <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 shadow-soft dark:border-white/10 dark:bg-zinc-950">
              <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("dash.activeMenu")}</div>
              <div className="mt-1 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{activeMenuName}</div>
              {!hasActiveMenu ? (
                <div className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{t("dash.activeMenu.hint")}</div>
              ) : null}
            </div>
          </div>

          <nav className="px-4 pb-6">
            {authed ? (
              <div className="space-y-4">
                {nav.map((section) => (
                  <div key={section.title}>
                    <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      {section.title}
                    </div>
                    <div className="space-y-1">
                      {section.items.map((it) => {
                        const isActive = isNavItemActive(pathname, it.href);
                        const disabled = Boolean(it.requiresMenu && !hasActiveMenu);
                        const locked =
                          it.feature === "analytics" && !canAccessFeature(planUser, "analytics").allowed;
                        return (
                          <NavItem
                            key={it.href}
                            href={it.href}
                            icon={it.icon}
                            label={it.label}
                            active={isActive}
                            disabled={disabled}
                            locked={locked}
                            onClick={(e) => {
                              if (disabled) e.preventDefault();
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/auth/logout");
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10"
                  >
                    <Icon name="logout" />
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
          <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-zinc-950/70">
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
              {!isEditorFullscreen ? (
                <label
                  htmlFor="dashboard-nav"
                  className="inline-flex h-11 min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10 md:hidden"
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
                </label>
              ) : null}

              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {pathname?.startsWith("/dashboard") ? t("dash.dashboard") : t("dash.brand")}
                </div>
                <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {hasActiveMenu ? t("dash.topSubtitle.active", { name: activeMenuName }) : t("dash.topSubtitle.pick")}
                </div>
              </div>

              {/* Switch Menu */}
              {authed && menusLoaded ? (
                <div className="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
                  <span className="inline-flex items-center rounded-full border border-zinc-200 px-3 py-1 text-xs font-semibold text-zinc-700 dark:border-white/10 dark:text-zinc-200">
                    {roleLabel}
                  </span>
                  {!isCashier ? (
                    <div className="inline-flex overflow-hidden rounded-xl border border-zinc-200 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => setUxMode("basic")}
                        className={cn(
                          "px-3 py-2 text-xs font-semibold",
                          uxMode === "basic" ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950" : "text-zinc-700 dark:text-zinc-200",
                        )}
                      >
                        {t("editor.mode.basic")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (uxMode === "advanced") return;
                          setAdvancedConfirmOpen(true);
                        }}
                        className={cn(
                          "px-3 py-2 text-xs font-semibold",
                          uxMode === "advanced" ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950" : "text-zinc-700 dark:text-zinc-200",
                        )}
                      >
                        {t("editor.mode.advanced")}
                      </button>
                    </div>
                  ) : null}
                  <LanguageToggle />
                  <MenuSelect
                    ariaLabel={t("dash.switchMenu")}
                    placeholder={t("dash.switchMenu.placeholder")}
                    value={activeMenu?.id ? String(activeMenu.id) : ""}
                    options={menuOptions}
                    onChange={(e) => {
                      const id = e.target.value ? Number(e.target.value) : null;
                      if (!id) {
                        clearActiveMenu();
                        didAutoSelectRef.current = false;
                        pushToast({ title: t("toast.menuCleared"), message: t("toast.pickAnother"), variant: "default" });
                        router.push("/dashboard");
                        router.refresh();
                        return;
                      }
                      const found = menuOptions.find((o) => o.id === id);
                      if (found) {
                        setActiveMenu(found.raw);
                        pushToast({ title: t("toast.switched"), message: found.name, variant: "success" });
                      }
                      router.push("/dashboard/menu");
                      router.refresh();
                    }}
                  />
                </div>
              ) : (
                <LanguageToggle />
              )}
            </div>
          </header>

          {hasActiveMenu ? (
            <div className="border-b border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-center text-sm font-medium text-emerald-950 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-100">
              {t("dash.editingBanner", { name: activeMenuName })}
            </div>
          ) : null}

          {/* Page content */}
          <main className={cn("mx-auto px-4 py-6 sm:px-6 lg:px-8", isEditorFullscreen ? "max-w-none" : "max-w-7xl")}>
            <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-zinc-950 sm:p-6">
              {showActiveMenuGate ? (
                <Card className="border-none shadow-none">
                  <CardHeader className="px-0 pt-0">
                    <div className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      {t("gate.title")}
                    </div>
                    <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                      {t("gate.desc")}
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-0">
                    {menusError ? (
                      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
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
                      <div className="mt-4 rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-zinc-950">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("gate.noMenus.title")}</div>
                        <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                          {t("gate.noMenus.desc")}
                        </div>
                        <div className="mt-4">
                          <Button
                            onClick={() => router.push("/dashboard/create")}
                            className="min-h-11 w-full sm:w-auto"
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
                              router.refresh();
                            }}
                            className="group rounded-2xl border border-zinc-200/70 bg-white p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-card dark:border-white/10 dark:bg-zinc-950 dark:hover:border-white/20"
                          >
                            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              {o.name}
                            </div>
                            <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t("gate.selectHint")}</div>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => router.push("/dashboard/create")}
                          className="rounded-2xl border border-dashed border-zinc-300 bg-white p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-card dark:border-white/20 dark:bg-zinc-950"
                        >
                          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("gate.createNew")}</div>
                          <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t("gate.createNew.hint")}</div>
                        </button>
                      </div>
                    ) : null}

                    <div className="pt-4">
                      <Button
                        variant="ghost"
                        onClick={() => {
                          clearActiveMenu();
                          router.push("/dashboard");
                          router.refresh();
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
                    <div className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      {t("dash.accessRestricted.title")}
                    </div>
                    <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                      {t("dash.accessRestricted.desc")}
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-0">
                    <Button onClick={() => router.push("/dashboard/orders")}>{t("dash.accessRestricted.cta")}</Button>
                  </CardContent>
                </Card>
              ) : uxMode === "basic" && isAdvancedRoute ? (
                <Card className="border-none shadow-none">
                  <CardHeader className="px-0 pt-0">
                    <div className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      {t("ux.advancedGate.title")}
                    </div>
                    <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                      {t("ux.advancedGate.desc")}
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-0">
                    <div className="flex gap-2">
                      <Button onClick={() => setAdvancedConfirmOpen(true)}>{t("ux.switchAdvanced")}</Button>
                      <Button variant="ghost" onClick={() => router.push("/dashboard/menu")}>{t("ux.backToPreview")}</Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                children
              )}
            </div>
          </main>
        </div>
      </div>
      <Modal
        open={advancedConfirmOpen}
        onClose={() => setAdvancedConfirmOpen(false)}
        title={t("ux.advancedConfirm.title")}
        description={t("ux.advancedConfirm.desc")}
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setAdvancedConfirmOpen(false)}>{t("common.cancel")}</Button>
          <Button
            onClick={() => {
              setUxMode("advanced");
              setAdvancedConfirmOpen(false);
            }}
          >
            {t("common.continue")}
          </Button>
        </div>
      </Modal>
      <OnboardingTour />
    </div>
  );
}

