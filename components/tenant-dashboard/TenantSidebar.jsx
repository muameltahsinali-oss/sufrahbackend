"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import SidebarItem from "../dashboard/sidebar/SidebarItem";
import SidebarIcon from "../dashboard/sidebar/SidebarIcons";
import MenuSwitcherDropdown from "../dashboard/sidebar/MenuSwitcherDropdown";
import { navItemIsActive } from "../dashboard/sidebar/navUtils";

export default function TenantSidebar({ menus, activeMenu, onSwitchMenu, t, isAr, isCashier = false }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const ownerLinks = [
    { href: "/tenant-dashboard", icon: "home", labelKey: "tenant.nav.overview" },
    { href: "/tenant-dashboard/orders", icon: "orders", labelKey: "tenant.nav.orders" },
    { href: "/tenant-dashboard/menu?tab=content", icon: "tag", labelKey: "tenant.nav.items", matchTab: "content" },
    { href: "/tenant-dashboard/menu?tab=prices", icon: "currency", labelKey: "tenant.nav.prices", matchTab: "prices" },
    { href: "/tenant-dashboard/menu?tab=share", icon: "share", labelKey: "tenant.nav.share", matchTab: "share" },
    { href: "/tenant-dashboard/menu/qr", icon: "qr", labelKey: "tenant.nav.qr" },
    { href: "/tenant-dashboard/analytics", icon: "chart", labelKey: "tenant.nav.analytics" },
    { href: "/tenant-dashboard/ratings", icon: "star", labelKey: "tenant.nav.ratings" },
    { href: "/tenant-dashboard/customers", icon: "users", labelKey: "tenant.nav.customers" },
    { href: "/tenant-dashboard/menu/settings", icon: "settings", labelKey: "tenant.nav.settings" },
    { href: "/tenant-dashboard/settings/staff", icon: "users", labelKey: "tenant.nav.staff" },
    { href: "/tenant-dashboard/account", icon: "user", labelKey: "tenant.nav.account" },
    { href: "/tenant-dashboard/support", icon: "help", labelKey: "tenant.nav.support" },
  ];

  const cashierLinks = [
    { href: "/tenant-dashboard/orders", icon: "orders", labelKey: "tenant.nav.orders" },
    { href: "/tenant-dashboard/account", icon: "user", labelKey: "tenant.nav.account" },
  ];

  const links = isCashier ? cashierLinks : ownerLinks;

  return (
    <div className="flex flex-col gap-6" dir={isAr ? "rtl" : "ltr"}>
      {!isCashier && menus.length > 0 ? (
        <MenuSwitcherDropdown
          label={t("dash.sidebar.group.myMenu")}
          active={false}
          options={menus}
          onPick={onSwitchMenu}
          emptyLabel={t("gate.noMenus.title")}
          isAr={isAr}
          activeMenuId={activeMenu?.id}
        />
      ) : null}

      <div className="space-y-1">
        {links.map((link) => {
          let isActive = false;
          if (link.matchTab) {
            isActive = pathname === "/tenant-dashboard/menu" && searchParams?.get("tab") === link.matchTab;
          } else if (link.href.includes("?tab=")) {
            isActive = false;
          } else {
            isActive = navItemIsActive(pathname, link.href) || pathname === link.href;
          }

          return (
            <SidebarItem
              key={link.href}
              href={link.href}
              icon={link.icon}
              label={t(link.labelKey)}
              active={isActive}
            />
          );
        })}
      </div>

      <div className="border-t border-black/6 pt-3">
        <button
          type="button"
          onClick={() => router.push("/auth/logout")}
          className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-start text-sm font-medium text-graphite transition hover:bg-black/[0.035] hover:text-ink"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ash transition group-hover:bg-black/[0.04] group-hover:text-graphite">
            <SidebarIcon name="logout" className="h-[17px] w-[17px]" />
          </span>
          {t("dash.logout")}
        </button>
      </div>
    </div>
  );
}
