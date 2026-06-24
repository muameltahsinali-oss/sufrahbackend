"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import AyanFloatingButton from "../../components/support/AyanFloatingButton";
import { useIsAuthenticated } from "../../lib/hooks/useIsAuthenticated";
import { useUserPlanStore } from "../../store/userPlanStore";
import { isEntitled, subscriptionPatchFromApiUser } from "../../lib/permissions";
import SubscriptionPaywall from "../../components/subscription/SubscriptionPaywall";
import { useI18n } from "../../lib/i18n/useI18n";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import MallCompactUsage from "../../components/mall-dashboard/MallCompactUsage";
import { normalizeMallUsage } from "../../lib/mall/mallUsage";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { cn } from "../../components/ui/cn";
import { mallNeedsOnboarding } from "../../lib/mall/mallOnboarding";

function NavIcon({ name }) {
  if (name === "overview")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  if (name === "restaurants")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M3 9h18M3 15h18M8 3v18M16 3v18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  if (name === "categories")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
        <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  if (name === "announcements")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M18 8a4 4 0 0 0-8 0c0 7-3 9-3 9h14s-3-2-3-9" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  if (name === "analytics")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M18 20V10M12 20V4M6 20v-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  if (name === "settings")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (name === "qr")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" />
        <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" />
        <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8" />
        <path d="M14 14h.01M17 14h.01M14 17h.01M17 17h.01M20 14h.01M20 17h.01M20 20h.01M17 20h.01M14 20h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  if (name === "promotions")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (name === "card")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M2 10h20" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  if (name === "help")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M9.5 9.5a2.5 2.5 0 0 1 4.2 1.8c0 1.8-2.2 2-2.2 3.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="12" cy="17" r="0.8" fill="currentColor" />
      </svg>
    );
  if (name === "user")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M5 20v-1.5a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5V20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  if (name === "external")
    return (
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return null;
}

const NAV_GROUPS = [
  {
    groupKey: "mallDash.navGroup.operations",
    links: [
      { href: "/mall-dashboard", labelKey: "mallDash.nav.overview", icon: "overview" },
      { href: "/mall-dashboard/restaurants", labelKey: "mallDash.nav.restaurants", icon: "restaurants" },
      { href: "/mall-dashboard/categories", labelKey: "mallDash.nav.categories", icon: "categories" },
      { href: "/mall-dashboard/announcements", labelKey: "mallDash.nav.announcements", icon: "announcements" },
      { href: "/mall-dashboard/promotions", labelKey: "mallDash.nav.promotions", icon: "promotions" },
    ],
  },
  {
    groupKey: "mallDash.navGroup.growth",
    links: [
      { href: "/mall-dashboard/analytics", labelKey: "mallDash.nav.analytics", icon: "analytics" },
      { href: "/mall-dashboard/qr", labelKey: "mallDash.nav.qr", icon: "qr" },
    ],
  },
  {
    groupKey: "mallDash.navGroup.account",
    links: [
      { href: "/mall-dashboard/account", labelKey: "mallDash.nav.account", icon: "user" },
      { href: "/mall-dashboard/settings", labelKey: "mallDash.nav.settings", icon: "settings" },
      { href: "/mall-dashboard/billing", labelKey: "mallDash.nav.billing", icon: "card" },
      { href: "/mall-dashboard/support", labelKey: "mallDash.nav.support", icon: "help" },
    ],
  },
];

const ALL_LINKS = NAV_GROUPS.flatMap((g) => g.links);

export default function MallDashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, isAr } = useI18n();
  const authed = useIsAuthenticated();
  const [user, setUser] = useState(() => (typeof window !== "undefined" ? getAuthUser() : null));
  const [mallProfile, setMallProfile] = useState(null);
  const [usage, setUsage] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const setFromApiUser = useUserPlanStore((s) => s.setFromApiUser);
  const planHydrated = useUserPlanStore((s) => s.hydrated);

  const isBillingRoute =
    pathname === "/mall-dashboard/billing" || pathname.startsWith("/mall-dashboard/billing/");
  const isOnboardingRoute =
    pathname === "/mall-dashboard/onboarding" || pathname.startsWith("/mall-dashboard/onboarding/");
  const subscriptionBlocked =
    authed && planHydrated && planUser && user?.role === "mall_owner" && !isEntitled(planUser);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    if (!authed) {
      router.replace(`/auth/login?next=/mall-dashboard`);
      return;
    }

    menuApi
      .getMe()
      .then(async (res) => {
        if (res?.data?.user) {
          const apiUser = res.data.user;
          const patch = subscriptionPatchFromApiUser(apiUser);
          setAuthUser({ ...apiUser, ...patch });
          setFromApiUser(apiUser);
          setUser(apiUser);
          if (apiUser.role !== "mall_owner") {
            router.replace("/dashboard");
            return;
          }
          try {
            const [settingsRes, usageRes] = await Promise.all([
              menuApi.getMallSettings(),
              menuApi.getMallUsage().catch(() => null),
            ]);
            const mall = settingsRes?.mall;
            if (mall) setMallProfile(mall);
            if (usageRes?.data) setUsage(normalizeMallUsage(usageRes.data));

            const needsOnboarding = mallNeedsOnboarding(mall);
            const onOnboarding = pathname.startsWith("/mall-dashboard/onboarding");
            if (needsOnboarding && !onOnboarding && !isBillingRoute) {
              router.replace("/mall-dashboard/onboarding");
            }
          } catch {
            // ignore onboarding redirect failures
          }
        }
      })
      .catch(() => {});
  }, [authed, router, pathname, setFromApiUser, isBillingRoute]);

  useEffect(() => {
    if (!authed || !planHydrated) return;
    if (user?.role !== "mall_owner") return;
    if (isBillingRoute) return;
    if (!isEntitled(planUser)) {
      router.replace("/mall-dashboard/billing?reason=expired");
    }
  }, [authed, planHydrated, user?.role, isBillingRoute, planUser, router]);

  if (!authed) return null;

  const isActive = (href) => {
    if (href === "/mall-dashboard") return pathname === "/mall-dashboard";
    return pathname.startsWith(href);
  };

  const activeLink = ALL_LINKS.find((l) => isActive(l.href));
  const activeGroup = NAV_GROUPS.find((g) => g.links.some((l) => isActive(l.href)));

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "M";

  const mallLogoUrl = mallProfile?.logo ? resolveAssetUrl(mallProfile.logo) : "";
  const publicMallHref = mallProfile?.slug ? `/mall/${mallProfile.slug}` : null;

  return (
    <div className="flex min-h-screen bg-paper text-ink" dir={isAr ? "rtl" : "ltr"}>
      {sidebarOpen ? (
        <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-30 flex w-64 flex-col border-e border-black/8 bg-white transition-transform duration-300 lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-black/8 px-5">
          <BrandLogo className="h-7 w-auto shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-graphite">{t("mallDash.brand")}</p>
          </div>
        </div>

        {mallProfile ? (
          <div className="border-b border-black/8 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/8 bg-mist">
                {mallLogoUrl ? (
                  <img src={mallLogoUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-brand">{mallProfile.name?.[0] || "M"}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{mallProfile.name}</p>
                <p className="truncate text-xs text-graphite">/{mallProfile.slug}</p>
              </div>
            </div>
            {publicMallHref ? (
              <a
                href={publicMallHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-black/8 bg-mist/50 px-3 py-2 text-xs font-semibold text-brand transition hover:bg-brand/5"
              >
                <NavIcon name="external" />
                {t("mallDash.viewPublicPage")}
              </a>
            ) : null}
          </div>
        ) : null}

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.groupKey}>
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-graphite/80">
                  {t(group.groupKey)}
                </p>
                <div className="space-y-0.5">
                  {group.links.map(({ href, labelKey, icon }) => {
                    const active = isActive(href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                          active ? "bg-brand/10 text-brand" : "text-graphite hover:bg-black/5 hover:text-ink",
                        )}
                      >
                        <NavIcon name={icon} />
                        {t(labelKey)}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>

        <div className="border-t border-black/8 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{user?.name || t("mallDash.defaultUser")}</p>
              <p className="truncate text-xs text-graphite">{user?.phone || user?.email || ""}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push("/auth/logout")}
            className="mt-3 w-full rounded-xl border border-black/8 py-2 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-50"
          >
            {t("mallDash.signOut")}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-black/8 bg-white px-4 lg:px-6">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/8 text-graphite transition-all hover:bg-mist lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">
              {t(activeLink?.labelKey || "mallDash.nav.overview")}
            </p>
            {activeGroup ? (
              <p className="truncate text-xs text-graphite">{t(activeGroup.groupKey)}</p>
            ) : null}
          </div>

          <MallCompactUsage usage={usage} />
          <LanguageToggle variant="icon" enabledLocales={["ar", "en"]} />
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {subscriptionBlocked && !isBillingRoute && !isOnboardingRoute ? (
            <SubscriptionPaywall reason="expired" billingHref="/mall-dashboard/billing" variant="mall" />
          ) : (
            children
          )}
        </main>
      </div>
      {!pathname?.startsWith("/mall-dashboard/settings") ? (
        <AyanFloatingButton audience="mall" menuId={null} />
      ) : null}
    </div>
  );
}
