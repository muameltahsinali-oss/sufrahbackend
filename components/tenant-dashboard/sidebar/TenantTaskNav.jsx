"use client";

import SidebarGroup from "../../../components/dashboard/sidebar/SidebarGroup";
import SidebarItem from "../../../components/dashboard/sidebar/SidebarItem";
import MenuSwitcherDropdown from "../../../components/dashboard/sidebar/MenuSwitcherDropdown";

export function buildTenantTaskNavSchema({ t, activeMenu, activeMall }) {
  const homeItems = [
    { kind: "link", href: "/tenant-dashboard", icon: "home", label: "الرئيسية" },
  ];

  const myMenuItems = [
    {
      kind: "link",
      href: "/tenant-dashboard/menu?tab=content",
      icon: "tag",
      label: "إدارة الأصناف",
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/tenant-dashboard/menu/qr",
      icon: "qr",
      label: "رمز QR",
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: activeMenu?.slug
        ? `/${activeMenu.slug}?mall=${activeMall?.slug || ""}`
        : "#",
      target: activeMenu?.slug ? "_blank" : undefined,
      icon: "eye",
      label: "مشاهدة القائمة بالمول",
      requiresMenu: true,
      nested: true,
    },
  ];

  const settingsItems = [
    {
      kind: "link",
      href: "/tenant-dashboard/menu/settings",
      icon: "settings",
      label: "إعدادات المطعم",
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/tenant-dashboard/settings/staff",
      icon: "users",
      label: "إدارة الكاشيرية (Staff)",
      requiresMenu: false,
      nested: true,
    },
  ];

  return [
    { id: "home", title: "لوحة تحكم المول", items: homeItems },
    { id: "myMenu", title: "قائمة الطعام", items: myMenuItems },
    { id: "settings", title: "الإعدادات", items: settingsItems },
  ];
}

import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { navItemIsActive } from "../../../components/dashboard/sidebar/navUtils";

export default function TenantTaskNav({
  schema,
  menus,
  activeMenu,
  onSwitchMenu,
  t,
  isAr,
}) {
  const [expandedGroupId, setExpandedGroupId] = useState(schema[0]?.id || "home");
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <div className="flex flex-col gap-6">
      {menus.length > 0 ? (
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

      <div className="flex flex-col gap-6">
        {schema.map((group) => {
          if (!group.items || group.items.length === 0) return null;

          return (
            <SidebarGroup 
              key={group.id} 
              groupId={group.id}
              title={group.title}
              expanded={expandedGroupId === group.id}
              onToggle={setExpandedGroupId}
            >
              {group.items.map((item, idx) => {
                if (item.requiresMenu && !activeMenu?.id) return null;
                const isActive = navItemIsActive(pathname, item.href, searchParams);
                return (
                  <SidebarItem
                    key={`${group.id}-${idx}`}
                    href={item.href}
                    icon={item.icon}
                    label={item.label}
                    active={isActive}
                    disabled={item.disabled}
                    locked={item.locked}
                    nested={item.nested}
                    target={item.target}
                  />
                );
              })}
            </SidebarGroup>
          );
        })}
      </div>
    </div>
  );
}
