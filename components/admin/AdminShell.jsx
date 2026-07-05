"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isAuthenticated } from "../../lib/auth";
import { isPlatformAdmin } from "../../lib/admin/platformAdmin";
import { menuApi } from "../../features/menu/menu.api";
import { setAuthUser } from "../../lib/authSession";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { BrandLogo } from "../ui/BrandLogo";
import { AdminTopBar } from "./AdminTopBar";

const NAV_GROUPS = [
  {
    titleKey: "admin.nav.group.dashboard",
    items: [{ href: "/admin", key: "admin.nav.overview" }],
  },
  {
    titleKey: "admin.nav.group.clientsNav",
    items: [{ href: "/admin/clients", key: "admin.nav.clients" }],
  },
  {
    titleKey: "admin.nav.group.billing",
    items: [
      { href: "/admin/subscriptions/plans", key: "admin.nav.plans" },
      { href: "/admin/subscriptions", key: "admin.nav.subscriptions" },
      { href: "/admin/subscriptions/payments", key: "admin.nav.payments" },
    ],
  },
  {
    titleKey: "admin.nav.group.analyticsNav",
    items: [{ href: "/admin/analytics", key: "admin.nav.analytics" }],
  },
  {
    titleKey: "admin.nav.group.operationsNav",
    items: [
      { href: "/admin/operations", key: "admin.nav.operations" },
      { href: "/admin/malls", key: "admin.nav.malls" },
      { href: "/admin/resellers", key: "admin.nav.resellers" },
    ],
  },
  {
    titleKey: "admin.nav.group.ayan",
    items: [
      { href: "/admin/ayan/knowledge", key: "admin.nav.ayanKnowledge" },
      { href: "/admin/ayan/knowledge-candidates", key: "admin.nav.ayanCandidates" },
      { href: "/admin/ayan/settings", key: "admin.nav.ayanSettings" },
      { href: "/admin/ayan/tickets", key: "admin.nav.ayanTickets" },
      { href: "/admin/ayan/conversations", key: "admin.nav.ayanConversations" },
    ],
  },
  {
    titleKey: "admin.nav.group.tools",
    items: [
      { href: "/admin/reports", key: "admin.nav.reports" },
      { href: "/admin/showcase", key: "admin.nav.showcase" },
      { href: "/admin/media-library", key: "admin.nav.mediaLibrary" },
      { href: "/admin/landing", key: "admin.nav.landing" },
      { href: "/admin/announcements", key: "admin.nav.announcements" },
      { href: "/admin/settings", key: "admin.nav.settings" },
    ],
  },
];

const MOBILE_NAV = [
  { href: "/admin", key: "admin.nav.overview" },
  { href: "/admin/clients", key: "admin.nav.clients" },
  { href: "/admin/operations", key: "admin.nav.operations" },
  { href: "/admin/malls", key: "admin.nav.malls" },
  { href: "/admin/analytics", key: "admin.nav.analytics" },
  { href: "/admin/subscriptions/plans", key: "admin.nav.plans" },
  { href: "/admin/subscriptions/payments", key: "admin.nav.payments" },
];

function navActive(pathname, href) {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/operations") {
    return (
      pathname === "/admin/operations" ||
      pathname?.startsWith("/admin/platform") ||
      pathname?.startsWith("/admin/errors") ||
      pathname?.startsWith("/admin/audit") ||
      pathname?.startsWith("/admin/health")
    );
  }
  return pathname === href || pathname?.startsWith(`${href}/`);
}

export function AdminShell({ children }) {
  const { t, dir, isAr } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [gate, setGate] = useState("loading");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated()) {
      router.replace(`/auth/admin-login?next=${encodeURIComponent(pathname || "/admin")}`);
    }
  }, [mounted, pathname, router]);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated()) return;

    let cancelled = false;
    (async () => {
      try {
        const json = await menuApi.getMe();
        const user = json?.data?.user ?? null;
        if (user) setAuthUser(user);
        if (cancelled) return;
        if (isPlatformAdmin(user)) {
          setGate("ok");
        } else {
          setGate("forbidden");
        }
      } catch {
        if (!cancelled) setGate("forbidden");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mounted, router]);

  if (!mounted || gate === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper text-ink">
        <p className="text-sm text-graphite">{t("admin.loading")}</p>
      </div>
    );
  }

  if (gate === "forbidden") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-paper px-4 text-center">
        <h1 className="text-xl font-semibold text-ink">{t("admin.forbidden.title")}</h1>
        <p className="max-w-md text-sm text-graphite">{t("admin.forbidden.body")}</p>
        <p className="max-w-md text-xs text-graphite">{t("admin.forbidden.detail")}</p>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-xl border border-black/10 bg-white px-4 text-sm font-semibold text-ink shadow-sm hover:bg-mist"
        >
          {t("admin.forbidden.back")}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-paper text-ink" dir={dir}>
      <AdminTopBar />
      <div className="mx-auto flex w-full max-w-[1400px] gap-6 px-4 py-6 lg:px-6">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-6 space-y-6">
            <div className="flex items-center gap-2">
              <BrandLogo isAr={isAr} className="h-8 max-h-8 w-auto" />
              <span className="text-xs font-semibold uppercase tracking-wide text-graphite">{t("admin.title")}</span>
            </div>
            <nav className="space-y-6 border-t border-black/5 pt-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.titleKey}>
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-graphite">
                    {t(group.titleKey)}
                  </p>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const active = navActive(pathname, item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={cn(
                            "block rounded-xl px-3 py-2 text-sm font-medium transition",
                            active ? "bg-mist text-ink shadow-sm" : "text-graphite hover:bg-mist/80 hover:text-ink",
                          )}
                        >
                          {t(item.key)}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <main className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-6">{children}</main>
        </div>
      </div>

      <nav className="fixed bottom-0 start-0 end-0 z-40 border-t border-black/10 bg-white/95 p-2 backdrop-blur lg:hidden">
        <div className="flex max-w-full gap-1 overflow-x-auto px-1 pb-2">
          {MOBILE_NAV.map((item) => {
            const active = navActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-lg px-2.5 py-2 text-xs font-medium",
                  active ? "bg-mist text-ink" : "text-graphite",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="h-16 lg:hidden" aria-hidden="true" />
    </div>
  );
}
