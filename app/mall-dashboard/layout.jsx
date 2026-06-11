"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isAuthenticated } from "../../lib/auth";
import { menuApi } from "../../features/menu/menu.api";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import AyanFloatingButton from "../../components/support/AyanFloatingButton";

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
  if (name === "menu-link")
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden>
        <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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
  return null;
}

export default function MallDashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const ok = isAuthenticated();
    if (!ok) {
      router.replace(`/auth/login?next=/mall-dashboard`);
    } else {
      setAuthed(true);
      const cached = getAuthUser();
      if (cached) setUser(cached);

      menuApi.getMe().then(async (res) => {
        if (res?.data?.user) {
          setAuthUser(res.data.user);
          setUser(res.data.user);
          if (res.data.user.role !== "mall_owner") {
            router.replace("/dashboard");
            return;
          }
          try {
            const settingsRes = await menuApi.getMallSettings();
            const mall = settingsRes?.mall;
            const needsOnboarding = mall && (!mall.description || !mall.logo);
            if (needsOnboarding && !pathname.startsWith("/mall-dashboard/settings")) {
              router.replace("/mall-dashboard/settings?onboarding=1");
            }
          } catch {
            // ignore onboarding redirect failures
          }
        }
      }).catch(() => {});
    }
  }, [router, pathname]);

  if (!authed) return null;

  const links = [
    { href: "/mall-dashboard", label: "Overview", icon: "overview" },
    { href: "/mall-dashboard/restaurants", label: "Restaurants", icon: "restaurants" },
    { href: "/mall-dashboard/categories", label: "Categories", icon: "categories" },
    { href: "/mall-dashboard/announcements", label: "Announcements", icon: "announcements" },
    { href: "/mall-dashboard/promotions", label: "Promotions", icon: "promotions" },
    { href: "/mall-dashboard/analytics", label: "Analytics", icon: "analytics" },
    { href: "/mall-dashboard/billing", label: "Billing", icon: "card" },
    { href: "/mall-dashboard/settings", label: "Settings", icon: "settings" },
    { href: "/mall-dashboard/qr", label: "Mall QR", icon: "qr" },
    { href: "/mall-dashboard/support", label: "Support", icon: "help" },
  ];

  const isActive = (href) => {
    if (href === "/mall-dashboard") return pathname === "/mall-dashboard";
    return pathname.startsWith(href);
  };

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()
    : "M";

  return (
    <div className="flex min-h-screen bg-paper text-ink" dir="ltr">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-black/8 bg-white transition-transform duration-300 lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-black/8 px-5">
          <BrandLogo className="h-7 w-auto" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-graphite">
              Mall Admin
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-0.5">
            {links.map(({ href, label, icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-brand/10 text-brand"
                      : "text-graphite hover:bg-black/5 hover:text-ink"
                  }`}
                >
                  <NavIcon name={icon} />
                  {label}
                </Link>
              );
            })}
          </div>

          <div className="mt-6 border-t border-black/8 pt-4 space-y-0.5">
            <Link
              href="/mall-dashboard/restaurants"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-graphite hover:bg-black/5 hover:text-ink transition-all"
            >
              <NavIcon name="restaurants" />
              إدارة المطاعم
            </Link>
          </div>
        </nav>

        {/* User Footer */}
        <div className="border-t border-black/8 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{user?.name || "Mall Owner"}</p>
              <p className="truncate text-xs text-graphite">{user?.phone || user?.email || ""}</p>
            </div>
          </div>
          <button
            onClick={() => router.push("/auth/logout")}
            className="mt-3 w-full rounded-xl border border-black/8 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-all"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-16 items-center gap-3 border-b border-black/8 bg-white px-4 lg:px-6">
          <button
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/8 text-graphite hover:bg-mist transition-all lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">
              {links.find(l => isActive(l.href))?.label || "Mall Dashboard"}
            </p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
      <AyanFloatingButton audience="mall" menuId={null} />
    </div>
  );
}
