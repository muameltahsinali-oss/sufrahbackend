"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isAuthenticated } from "../../lib/auth";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import { menuApi } from "../../features/menu/menu.api";
import { resellerApi } from "../../features/reseller/reseller.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { LanguageToggle } from "../../components/ui/LanguageToggle";
import RouteErrorCard, { RouteErrorButton } from "../../components/ui/RouteErrorCard";
import { cn } from "../../components/ui/cn";

export default function ResellerLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, dir, isAr } = useI18n();
  const [gate, setGate] = useState("loading");
  const [mounted, setMounted] = useState(false);
  const [user, setUserState] = useState(null);
  const [profileStatus, setProfileStatus] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const loginNext = encodeURIComponent(pathname || "/reseller");
  const loginHref = `/auth/reseller-login?next=${loginNext}`;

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
        if (role !== "reseller" && role !== "platform_admin") {
          setGate("forbidden");
          return;
        }

        const statusRes = await resellerApi.getStatus();
        const status = statusRes?.data?.profile?.status || "pending";
        setProfileStatus(status);
        setGate(status === "approved" || role === "platform_admin" ? "ok" : "pending");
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
        <p className="text-sm text-graphite">{t("reseller.loading")}</p>
      </div>
    );
  }

  if (gate === "error") {
    return (
      <RouteErrorCard
        title={t("reseller.gate.error.title")}
        description={t("reseller.gate.error.body")}
        primaryAction={
          <RouteErrorButton onClick={() => { setGate("loading"); setRetryKey((k) => k + 1); }}>
            {t("reseller.gate.error.retry")}
          </RouteErrorButton>
        }
      />
    );
  }

  if (gate === "forbidden") {
    return (
      <RouteErrorCard
        title={t("reseller.forbidden.title")}
        description={t("reseller.forbidden.body")}
        primaryAction={<RouteErrorButton href={loginHref} variant="secondary">{t("reseller.forbidden.back")}</RouteErrorButton>}
      />
    );
  }

  if (gate === "pending") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper px-4 text-ink" dir={dir}>
        <div className="max-w-md rounded-2xl border border-black/10 bg-white p-6 text-center shadow-sm">
          <BrandLogo isAr={isAr} className="mx-auto mb-4 h-10 w-auto" />
          <h1 className="text-lg font-semibold">{t("reseller.pending.title")}</h1>
          <p className="mt-2 text-sm text-graphite">{t("reseller.pending.body")}</p>
          {profileStatus === "rejected" ? (
            <p className="mt-3 text-sm text-red-700">{t("reseller.pending.rejected")}</p>
          ) : null}
          <button
            type="button"
            onClick={() => router.push("/auth/logout")}
            className="mt-6 inline-flex min-h-10 items-center rounded-xl border border-black/10 px-4 text-sm font-semibold"
          >
            {t("dash.logout")}
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/reseller", key: "reseller.nav.dashboard" },
    { href: "/reseller/menus", key: "reseller.nav.menus" },
    { href: "/reseller/leads", key: "reseller.nav.leads" },
    { href: "/reseller/portfolio", key: "reseller.nav.portfolio" },
    { href: "/reseller/wallet", key: "reseller.nav.wallet" },
    { href: "/reseller/commissions", key: "reseller.nav.commissions" },
    { href: "/reseller/clients", key: "reseller.nav.clients" },
    { href: "/reseller/notifications", key: "reseller.nav.notifications" },
    { href: "/reseller/audit", key: "reseller.nav.audit" },
  ];

  return (
    <div className="min-h-dvh bg-paper text-ink" dir={dir}>
      <header className="border-b border-black/5 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo isAr={isAr} className="h-8 max-h-8 w-auto" />
            <span className="text-xs font-semibold uppercase tracking-wide text-graphite">{t("reseller.workspace.title")}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden truncate rounded-full border border-black/5 bg-mist px-3 py-1 text-xs font-semibold text-ink sm:inline-flex">
              {user?.name || t("reseller.role.label")}
            </span>
            <LanguageToggle variant="icon" />
            <button type="button" onClick={() => router.push("/auth/logout")} className="inline-flex min-h-9 items-center rounded-xl border border-black/10 bg-white px-3 text-xs font-semibold text-ink shadow-sm hover:bg-mist">
              {t("dash.logout")}
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1200px] gap-1 overflow-x-auto px-2 pb-2 lg:px-4">
          {navItems.map((item) => {
            const isRootNav = item.href === "/reseller";
            const active = isRootNav ? pathname === item.href : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={cn("shrink-0 rounded-xl px-3 py-2 text-sm font-medium transition", active ? "bg-mist text-ink shadow-sm" : "text-graphite hover:bg-mist/70")}>
                {t(item.key)}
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
