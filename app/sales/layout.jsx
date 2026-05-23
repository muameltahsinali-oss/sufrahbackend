"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isAuthenticated } from "../../lib/auth";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import RouteErrorCard, { RouteErrorButton } from "../../components/ui/RouteErrorCard";
import { cn } from "../../components/ui/cn";
import Link from "next/link";

export default function SalesLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, dir, isAr } = useI18n();
  const [gate, setGate] = useState("loading");
  const [user, setUser] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const loginNext = encodeURIComponent(pathname || "/sales");
  const loginHref = `/auth/login?next=${loginNext}`;

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace(loginHref);
      return;
    }

    let cancelled = false;

    (async () => {
      const cached = getAuthUser();
      if (!cancelled && cached) setUser(cached);
      try {
        const me = await menuApi.getMe();
        const nextUser = me?.data?.user ?? null;
        if (!cancelled && nextUser) {
          setAuthUser(nextUser);
          setUser(nextUser);
        }
        const role = nextUser?.role || cached?.role;
        if (!cancelled) setGate(role === "sales_manager" ? "ok" : "forbidden");
      } catch {
        if (!cancelled) setGate("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loginHref, pathname, retryKey, router]);

  if (gate === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper text-ink">
        <p className="text-sm text-graphite">{t("sales.loading")}</p>
      </div>
    );
  }

  if (gate === "error") {
    return (
      <RouteErrorCard
        title={t("sales.gate.error.title")}
        description={t("sales.gate.error.body")}
        primaryAction={
          <RouteErrorButton
            onClick={() => {
              setGate("loading");
              setRetryKey((k) => k + 1);
            }}
          >
            {t("sales.gate.error.retry")}
          </RouteErrorButton>
        }
        secondaryAction={
          <RouteErrorButton href={loginHref} variant="secondary">
            {t("sales.forbidden.back")}
          </RouteErrorButton>
        }
      />
    );
  }

  if (gate === "forbidden") {
    return (
      <RouteErrorCard
        title={t("sales.forbidden.title")}
        description={t("sales.forbidden.body")}
        primaryAction={
          <RouteErrorButton href={loginHref} variant="secondary">
            {t("sales.forbidden.back")}
          </RouteErrorButton>
        }
      />
    );
  }

  const navItems = [
    { href: "/sales", key: "sales.nav.dashboard" },
    { href: "/sales/reps", key: "sales.nav.reps" },
    { href: "/sales/clients", label: "Clients" },
    { href: "/sales/zones", key: "sales.nav.zones" },
    { href: "/sales/leads", key: "sales.nav.leads" },
    { href: "/sales/tasks", key: "sales.nav.tasks" },
    { href: "/sales/targets", key: "sales.nav.targets" },
    { href: "/sales/activity", key: "sales.nav.activity" },
    { href: "/dashboard/menu", label: "Dashboard" },
  ];

  return (
    <div className="min-h-dvh bg-paper text-ink" dir={dir}>
      <header className="border-b border-black/5 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo isAr={isAr} className="h-8 max-h-8 w-auto" />
            <span className="text-xs font-semibold uppercase tracking-wide text-graphite">
              {t("sales.workspace.title")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-black/5 bg-mist px-3 py-1 text-xs font-semibold text-ink sm:inline-flex">
              {user?.name || t("dash.role.salesManager")}
            </span>
            <LanguageToggle variant="icon" />
            <button
              type="button"
              onClick={() => router.push("/auth/logout")}
              className="inline-flex min-h-9 items-center rounded-xl border border-black/10 bg-white px-3 text-xs font-semibold text-ink shadow-sm hover:bg-mist"
            >
              {t("dash.logout")}
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-2 pb-2 lg:px-4">
          {navItems.map((item) => {
            const isRootNav = item.href === "/sales";
            const active = isRootNav ? pathname === item.href : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-xl px-3 py-2 text-sm font-medium transition",
                  active ? "bg-mist text-ink shadow-sm" : "text-graphite hover:bg-mist/70",
                )}
              >
                {item.label || t(item.key)}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-[1280px] px-4 py-6 lg:px-6">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-6">{children}</div>
      </main>
    </div>
  );
}
