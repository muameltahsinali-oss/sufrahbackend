"use client";

import { usePathname, useSearchParams } from "next/navigation";
import SidebarItem from "../dashboard/sidebar/SidebarItem";
import MenuSwitcherDropdown from "../dashboard/sidebar/MenuSwitcherDropdown";
import { navItemIsActive } from "../dashboard/sidebar/navUtils";

export default function TenantSidebar({ menus, activeMenu, onSwitchMenu, t, isAr }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const links = [
    {
      href: "/tenant-dashboard",
      icon: "home",
      label: "نظرة عامة (الرئيسية)",
    },
    {
      href: "/tenant-dashboard/orders",
      icon: "orders",
      label: "إدارة الطلبات",
    },
    {
      href: "/tenant-dashboard/menu?tab=content",
      icon: "tag",
      label: "إدارة الأصناف",
    },
    {
      href: "/tenant-dashboard/menu/settings",
      icon: "settings",
      label: "إعدادات المطعم",
    },
    {
      href: "/tenant-dashboard/settings/staff",
      icon: "users",
      label: "إدارة الكاشيرية",
    },
    {
      href: "/tenant-dashboard/support",
      icon: "help",
      label: t("dash.nav.support") || "الدعم",
    },
  ];

  return (
    <div className="flex flex-col gap-6" dir={isAr ? "rtl" : "ltr"}>
      {menus.length > 0 ? (
        <MenuSwitcherDropdown
          label={t("dash.sidebar.group.myMenu") || "قوائمي"}
          active={false}
          options={menus}
          onPick={onSwitchMenu}
          emptyLabel={t("gate.noMenus.title") || "لا توجد قوائم"}
          isAr={isAr}
          activeMenuId={activeMenu?.id}
        />
      ) : null}

      <div className="space-y-1">
        {links.map((link) => {
          // Special logic for menu catalog
          let isActive = false;
          if (link.href.includes("?tab=content")) {
            isActive = pathname === "/tenant-dashboard/menu" && searchParams?.get("tab") === "content";
          } else {
            isActive = pathname === link.href;
          }

          return (
            <SidebarItem
              key={link.href}
              href={link.href}
              icon={link.icon}
              label={link.label}
              active={isActive}
            />
          );
        })}
      </div>
    </div>
  );
}
