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
        ? `/menu/${activeMenu.slug}?mall=${activeMall?.slug || ""}`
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
  ];

  return [
    { id: "home", title: "لوحة تحكم المول", items: homeItems },
    { id: "myMenu", title: "قائمة الطعام", items: myMenuItems },
    { id: "settings", title: "الإعدادات", items: settingsItems },
  ];
}

export default function TenantTaskNav({
  schema,
  menus,
  activeMenu,
  onSwitchMenu,
  t,
  isAr,
}) {
  return (
    <div className="flex flex-col gap-6">
      {menus.length > 0 ? (
        <MenuSwitcherDropdown
          menus={menus}
          activeMenu={activeMenu}
          onChange={onSwitchMenu}
          t={t}
          isAr={isAr}
        />
      ) : null}

      <div className="flex flex-col gap-6">
        {schema.map((group) => {
          if (!group.items || group.items.length === 0) return null;

          return (
            <SidebarGroup key={group.id} title={group.title}>
              {group.items.map((item, idx) => {
                if (item.requiresMenu && !activeMenu?.id) return null;
                return <SidebarItem key={`${group.id}-${idx}`} item={item} />;
              })}
            </SidebarGroup>
          );
        })}
      </div>
    </div>
  );
}
