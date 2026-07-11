"use client";

import { canAccessFeature } from "../../../lib/permissions";
import { TEMPLATES_PAGE_ENABLED } from "../../../lib/dashboard/temporaryFeatureFlags";
import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";
import MenuSwitcherDropdown from "./MenuSwitcherDropdown";
import { navItemIsActive } from "./navUtils";

export function buildDashboardTaskNavSchema({ t, isCashier, activeMenu }) {
  if (isCashier) {
    return [
      {
        id: "myMenu",
        title: t("dash.sidebar.group.myMenu"),
        icon: "menu",
        items: [
          {
            kind: "link",
            href: "/dashboard/menu?tab=content",
            icon: "tag",
            label: t("dash.sidebar.items.dishes"),
            requiresMenu: true,
            nested: true,
          },
        ],
      },
      {
        id: "orders",
        title: t("dash.sidebar.group.orders"),
        icon: "orders",
        items: [
          {
            kind: "link",
            href: "/dashboard/orders",
            icon: "orders",
            label: t("dash.sidebar.orders.live"),
            requiresMenu: true,
            nested: true,
          },
        ],
      },
      {
        id: "settings",
        title: t("dash.sidebar.group.settings"),
        icon: "settings",
        items: [
          {
            kind: "link",
            href: "/dashboard/account",
            icon: "user",
            label: t("dash.nav.account"),
            nested: true,
          },
          {
            kind: "link",
            href: "/dashboard/support",
            icon: "help",
            label: t("dash.nav.support"),
            nested: true,
          },
        ],
      },
    ];
  }

  const homeItems = [
    { kind: "link", href: "/dashboard", icon: "home", label: t("dash.nav.controlPanel") },
    {
      kind: "link",
      href: "/dashboard/orders",
      icon: "orders",
      label: t("dash.sidebar.orders.live"),
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/analytics",
      icon: "chart",
      label: t("dash.nav.analytics"),
      requiresMenu: true,
      feature: "analytics",
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/ratings",
      icon: "star",
      label: t("dash.nav.ratings"),
      requiresMenu: true,
      nested: true,
    },
  ];

  const myMenuItems = [
    {
      kind: "link",
      href: "/dashboard/menu?tab=content",
      icon: "tag",
      label: t("dash.sidebar.items.dishes"),
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/menu?tab=prices",
      icon: "currency",
      label: t("dash.sidebar.items.prices"),
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/menu/appearance",
      icon: "palette",
      label: t("dash.sidebar.items.menuDesign"),
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/menu/content",
      icon: "menu",
      label: t("dash.sidebar.items.menuContent"),
      requiresMenu: true,
      nested: true,
    },
    ...(TEMPLATES_PAGE_ENABLED
      ? [
          {
            kind: "link",
            href: "/dashboard/templates",
            icon: "grid",
            label: t("dash.nav.templates"),
            requiresMenu: true,
            nested: true,
          },
        ]
      : []),
    {
      kind: "link",
      href: activeMenu?.slug
        ? `/${activeMenu.slug}`
        : "/dashboard/menu?tab=share&focus=preview",
      target: activeMenu?.slug ? "_blank" : undefined,
      icon: "eye",
      label: t("dash.sidebar.items.watchMenu"),
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/menu/editor",
      icon: "layout",
      label: t("dash.nav.editor"),
      requiresMenu: true,
      nested: true,
    },
  ];

  const sharingItems = [
    {
      kind: "link",
      href: "/dashboard/menu?tab=share&focus=link",
      icon: "link",
      label: t("dash.sidebar.share.link"),
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/menu/qr",
      icon: "qr",
      label: t("dash.sidebar.share.qr"),
      requiresMenu: true,
      nested: true,
    },
  ];

  const settingsItems = [
    {
      kind: "link",
      href: "/dashboard/menu/settings",
      icon: "settings",
      label: t("dash.nav.menuSettings"),
      requiresMenu: true,
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/settings/staff",
      icon: "users",
      label: t("dash.nav.staff"),
      nested: true,
    },
    {
      kind: "link",
      href: "/dashboard/settings/connector",
      icon: "settings",
      label: t("dash.nav.connector"),
      nested: true,
    },
    { kind: "link", href: "/dashboard/billing", icon: "card", label: t("dash.nav.billing"), nested: true },
    { kind: "link", href: "/dashboard/account", icon: "user", label: t("dash.nav.account"), nested: true },
    { kind: "link", href: "/dashboard/support", icon: "help", label: t("dash.nav.support"), nested: true },
    {
      kind: "link",
      href: "/dashboard/create",
      icon: "settings",
      label: t("dash.nav.createMenu"),
      nested: true,
    }
  ];

  return [
    { id: "home", title: t("dash.sidebar.group.home"), icon: "home", items: homeItems },
    { id: "myMenu", title: t("dash.sidebar.group.myMenu"), icon: "menu", items: myMenuItems },
    { id: "sharing", title: t("dash.sidebar.group.sharing"), icon: "share", items: sharingItems },
    { id: "settings", title: t("dash.sidebar.group.settings"), icon: "settings", items: settingsItems },
  ];
}

export default function DashboardTaskNav({
  sections,
  pathname,
  searchParams,
  hasActiveMenu,
  planUser,
  menuOptions,
  activeMenu,
  pickActiveMenu,
  router,
  t,
  isAr,
  isCashier,
  expandedNavGroupId,
  toggleNavAccordion,
  emphasizeMyMenu,
  dimOtherGroups,
}) {
  return (
    <div className="space-y-1.5">
      {sections.map((section) => {
        const expanded = expandedNavGroupId === section.id;
        const emphasized = emphasizeMyMenu && section.id === "myMenu";
        const dimmed = dimOtherGroups && section.id !== "myMenu";
        const hasActiveChild = section.items.some((it) => {
          if (it.kind !== "link" || !it.href) return false;
          return navItemIsActive(pathname, it.href, searchParams);
        });

        return (
          <SidebarGroup
            key={section.id}
            groupId={section.id}
            title={section.title}
            icon={section.icon || "menu"}
            expanded={expanded}
            onToggle={toggleNavAccordion}
            emphasized={emphasized}
            dimmed={dimmed}
            hasActiveChild={hasActiveChild}
          >
            {section.items.map((it, idx) => {
              const key = `${section.id}-${it.kind}-${it.href || idx}`;
              if (it.kind === "menusDropdown") {
                const isActive =
                  pathname === "/dashboard/menus" ||
                  pathname === "/dashboard/create";
                return (
                  <div key={key} className="px-0.5">
                    <MenuSwitcherDropdown
                      label={it.label}
                      active={isActive}
                      options={menuOptions}
                      onPick={pickActiveMenu}
                      emptyLabel={t("gate.noMenus.title")}
                      isAr={isAr}
                      activeMenuId={activeMenu?.id}
                      createLabel={t("dash.createMenu.clearCta")}
                      onCreateNew={() => router.push("/dashboard/create")}
                    />
                  </div>
                );
              }

              const isActive = navItemIsActive(pathname, it.href, searchParams);
              const disabled = Boolean(it.disabled || (it.requiresMenu && !hasActiveMenu));
              const locked = Boolean(it.locked || (it.feature === "analytics" && !canAccessFeature(planUser, "analytics").allowed));

              return (
                <SidebarItem
                  key={key}
                  href={it.href}
                  icon={it.icon}
                  label={it.label}
                  active={isActive}
                  disabled={disabled}
                  locked={locked}
                  nested={Boolean(it.nested)}
                  target={it.target}
                  onClick={(e) => {
                    if (disabled) e.preventDefault();
                  }}
                />
              );
            })}
          </SidebarGroup>
        );
      })}
    </div>
  );
}
