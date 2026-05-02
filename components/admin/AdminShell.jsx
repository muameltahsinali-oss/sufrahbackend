"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { isAuthenticated } from "../../lib/auth";
import { isPlatformAdmin } from "../../lib/admin/platformAdmin";
import { menuApi } from "../../features/menu/menu.api";
import { setAuthUser } from "../../lib/authSession";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { BrandLogo } from "../ui/BrandLogo";

const NAV = [
  { href: "/admin", key: "admin.nav.overview" },
  { href: "/admin/users", key: "admin.nav.users" },
  { href: "/admin/stats", key: "admin.nav.stats" },
  { href: "/admin/reports", key: "admin.nav.reports" },
  { href: "/admin/announcements", key: "admin.nav.announcements" },
  { href: "/admin/errors", key: "admin.nav.errors" },
  { href: "/admin/platform", key: "admin.nav.platform" },
  { href: "/admin/health", key: "admin.nav.health" },
  { href: "/admin/audit", key: "admin.nav.audit" },
  { href: "/admin/settings", key: "admin.nav.settings" },
];

export function AdminShell({ children }) {
  const { t, isAr } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [gate, setGate] = useState("loading");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated()) {
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || "/admin")}`);
      return;
    }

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
  }, [mounted, pathname, router]);

  const navItems = useMemo(() => NAV, []);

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
    <div className="min-h-dvh bg-paper text-ink">
      <div className="mx-auto flex w-full max-w-[1400px] gap-6 px-4 py-6 lg:px-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-6 space-y-6">
            <div className="flex items-center gap-2">
              <BrandLogo isAr={isAr} className="h-8 max-h-8 w-auto" />
              <span className="text-xs font-semibold uppercase tracking-wide text-graphite">{t("admin.title")}</span>
            </div>
            <nav className="space-y-1 border-t border-black/5 pt-4">
              {navItems.map((item) => {
                const active = pathname === item.href || (item.href !== "/admin" && pathname?.startsWith(item.href));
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
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <main className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-6">{children}</main>
        </div>
      </div>

      <nav className="fixed bottom-0 start-0 end-0 z-40 border-t border-black/10 bg-white/95 p-2 backdrop-blur lg:hidden">
        <div className="flex max-w-full gap-1 overflow-x-auto px-1 pb-2">
          {navItems.slice(0, 6).map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname?.startsWith(item.href));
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
