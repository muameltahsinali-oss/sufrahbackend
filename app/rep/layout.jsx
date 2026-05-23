"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isAuthenticated } from "../../lib/auth";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import RouteErrorCard, { RouteErrorButton } from "../../components/ui/RouteErrorCard";
import { cn } from "../../components/ui/cn";

export default function RepLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, dir, isAr } = useI18n();
  const [gate, setGate] = useState("loading");
  const [mounted, setMounted] = useState(false);
  const [user, setUserState] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const loginNext = encodeURIComponent(pathname || "/rep");
  const loginHref = `/auth/login?next=${loginNext}`;

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!mounted) return undefined;
    if (!isAuthenticated()) {
      router.replace(loginHref);
      return undefined;
    }

    let cancelled = false;

    (async () => {
      const cached = getAuthUser();
      if (!cancelled && cached) setUserState(cached);
      try {
        const json = await menuApi.getMe();
        const fresh = json?.data?.user ?? null;
        if (cancelled) return;
        if (fresh) {
          setAuthUser(fresh);
          setUserState(fresh);
        }
        const role = fresh?.role || cached?.role;
        setGate(role === "sales_rep" ? "ok" : "forbidden");
      } catch {
        if (!cancelled) setGate("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loginHref, mounted, pathname, retryKey, router]);

  if (!mounted || gate === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper text-ink">
        <p className="text-sm text-graphite">{t("rep.loading")}</p>
      </div>
    );
  }

  if (gate === "error") {
    return (
      <RouteErrorCard
        title={t("rep.gate.error.title")}
        description={t("rep.gate.error.body")}
        primaryAction={
          <RouteErrorButton
            onClick={() => {
              setGate("loading");
              setRetryKey((k) => k + 1);
            }}
          >
            {t("rep.gate.error.retry")}
          </RouteErrorButton>
        }
        secondaryAction={
          <RouteErrorButton href={loginHref} variant="secondary">
            {t("rep.forbidden.back")}
          </RouteErrorButton>
        }
      />
    );
  }

  if (gate === "forbidden") {
    return (
      <RouteErrorCard
        title={t("rep.forbidden.title")}
        description={t("rep.forbidden.body")}
        primaryAction={
          <RouteErrorButton href={loginHref} variant="secondary">
            {t("rep.forbidden.back")}
          </RouteErrorButton>
        }
      />
    );
  }

  const navItems = [
    { href: "/rep", key: "rep.nav.dashboard" },
    { href: "/rep/leads", key: "rep.nav.leads" },
    { href: "/rep/tasks", key: "rep.nav.tasks" },
    { href: "/rep/clients", key: "rep.nav.clients" },
    { href: "/rep/activity", key: "rep.nav.activity" },
    { href: "/dashboard/menu", label: "Dashboard" },
  ];

  return (
    <div className="min-h-dvh bg-paper text-ink" dir={dir}>
      <header className="border-b border-black/5 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo isAr={isAr} className="h-8 max-h-8 w-auto" />
            <span className="text-xs font-semibold uppercase tracking-wide text-graphite">
              {t("rep.workspace.title")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden truncate rounded-full border border-black/5 bg-mist px-3 py-1 text-xs font-semibold text-ink sm:inline-flex">
              {user?.name || t("dash.role.salesRep")}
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
        <nav className="mx-auto flex max-w-[1200px] gap-1 overflow-x-auto px-2 pb-2 lg:px-4">
          {navItems.map((item) => {
            const isRootNav = item.href === "/rep";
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
      <main className="mx-auto w-full max-w-[1200px] px-4 py-6 lg:px-6">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-6">{children}</div>
      </main>
    </div>
  );
}
