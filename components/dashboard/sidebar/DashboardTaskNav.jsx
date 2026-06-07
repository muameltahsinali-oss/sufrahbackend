"use client";

import { canAccessFeature } from "../../../lib/permissions";
import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";
import MenuSwitcherDropdown from "./MenuSwitcherDropdown";
import { navItemIsActive } from "./navUtils";

export function buildDashboardTaskNavSchema({ t, isCashier, activeMenu }) {
  const isMallRestaurant = activeMenu?.malls_count > 0 || (activeMenu?.malls && activeMenu.malls.length > 0);
  const activeMall = isMallRestaurant ? activeMenu.malls?.[0] : null;

  if (isCashier) {
    return [
      {
        id: "myMenu",
        title: t("dash.sidebar.group.myMenu"),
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
      ...(!isMallRestaurant ? [{
        id: "orders",
        title: t("dash.sidebar.group.orders"),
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
      }] : []),
    ];
  }

  const homeItems = [
    { kind: "link", href: "/dashboard", icon: "home", label: t("dash.nav.controlPanel") },
    ...(!isMallRestaurant ? [
      {
        kind: "link",
        href: "/dashboard/orders",
        icon: "orders",
        label: t("dash.sidebar.orders.live"),
        requiresMenu: true,
        nested: true,
      }
    ] : []),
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
    ...(isMallRestaurant ? [
      {
        kind: "link",
        href: "#",
        icon: "palette",
        label: "قالب المول (معين)",
        requiresMenu: true,
        nested: true,
        disabled: true,
        locked: true,
      }
    ] : [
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
        href: "/dashboard/templates",
        icon: "palette",
        label: t("dash.nav.templates"),
        requiresMenu: true,
        nested: true,
      }
    ]),
    {
      kind: "link",
      href: activeMenu?.slug
        ? (isMallRestaurant && activeMall?.slug
          ? `/menu/${activeMenu.slug}?mall=${activeMall.slug}`
          : `/${activeMenu.slug}`)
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
    ...(isMallRestaurant ? [] : [
      { kind: "link", href: "/dashboard/billing", icon: "card", label: t("dash.nav.billing"), nested: true },
      {
        kind: "link",
        href: "/dashboard/create",
        icon: "settings",
        label: t("dash.nav.createMenu"),
        nested: true,
      }
    ]),
  ];

  return [
    { id: "home", title: t("dash.sidebar.group.home"), items: homeItems },
    { id: "myMenu", title: t("dash.sidebar.group.myMenu"), items: myMenuItems },
    { id: "sharing", title: t("dash.sidebar.group.sharing"), items: sharingItems },
    { id: "settings", title: t("dash.sidebar.group.settings"), items: settingsItems },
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
    <div className="space-y-2">
      {sections.map((section) => {
        const expanded = expandedNavGroupId === section.id;
        const emphasized = emphasizeMyMenu && section.id === "myMenu";
        const dimmed = dimOtherGroups && section.id !== "myMenu";

        return (
          <SidebarGroup
            key={section.id}
            groupId={section.id}
            title={section.title}
            expanded={expanded}
            onToggle={toggleNavAccordion}
            emphasized={emphasized}
            dimmed={dimmed}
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
