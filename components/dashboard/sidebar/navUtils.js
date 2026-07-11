/**
 * Dashboard sidebar route helpers (task-based nav, tab/focus query support).
 */

export function hrefBasePath(href) {
  if (!href) return "";
  const q = href.indexOf("?");
  return q >= 0 ? href.slice(0, q) : href;
}

export function parseHrefQuery(href) {
  const q = href.indexOf("?");
  if (q < 0) return { tab: null, focus: null };
  try {
    const sp = new URLSearchParams(href.slice(q + 1));
    return { tab: sp.get("tab"), focus: sp.get("focus") };
  } catch {
    return { tab: null, focus: null };
  }
}

/** Active nav item; supports `/dashboard/menu?tab=&focus=` */
export function navItemIsActive(pathname, href, searchParams) {
  if (!pathname || !href) return false;
  const base = hrefBasePath(href);
  const { tab: wantTab, focus: wantFocus } = parseHrefQuery(href);

  if (base === "/dashboard/menu") {
    if (pathname !== "/dashboard/menu") return false;
    const curTab = searchParams?.get("tab") || "content";
    const curFocus = searchParams?.get("focus") || "";
    const wTab = wantTab || "content";
    const wFocus = wantFocus || "";
    if (curTab !== wTab) return false;
    if (wFocus) return curFocus === wFocus;
    return curFocus === "";
  }

  if (pathname === href || pathname === base) return true;
  if (href === "/dashboard/menu" || base === "/dashboard/menu") return false;
  return pathname.startsWith(`${base}/`);
}

/**
 * Which accordion group should be open for the current route.
 * IDs: home | myMenu | orders | sharing | settings
 * @param {{ isCashier?: boolean }} opts
 */
export function resolveNavGroupFromRoute(pathname, searchParams, opts = {}) {
  if (!pathname) return "myMenu";

  if (opts.isCashier) {
    if (pathname.startsWith("/dashboard/orders")) return "orders";
    if (pathname.startsWith("/dashboard/account") || pathname.startsWith("/dashboard/support")) return "settings";
    return "myMenu";
  }

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/menus") || pathname.startsWith("/dashboard/analytics") || pathname.startsWith("/dashboard/ratings")) {
    return "home";
  }

  if (pathname.startsWith("/dashboard/orders")) return "orders";

  if (pathname.startsWith("/dashboard/menu/settings")) return "settings";

  if (
    pathname.startsWith("/dashboard/settings/staff") ||
    pathname.startsWith("/dashboard/settings/connector") ||
    pathname.startsWith("/dashboard/billing") ||
    pathname.startsWith("/dashboard/account") ||
    pathname.startsWith("/dashboard/support")
  ) {
    return "settings";
  }

  if (pathname.startsWith("/dashboard/templates")) return "myMenu";

  if (pathname.startsWith("/dashboard/create")) return "settings";

  if (pathname.startsWith("/dashboard/menu/qr")) return "sharing";

  if (pathname === "/dashboard/menu") {
    const tab = searchParams?.get("tab") || "content";
    const focus = searchParams?.get("focus") || "";
    if (tab === "share") {
      if (focus === "preview") return "myMenu";
      return "sharing";
    }
    return "myMenu";
  }

  if (pathname.startsWith("/dashboard/menu/")) {
    if (pathname.startsWith("/dashboard/menu/editor")) return "myMenu";
    return "myMenu";
  }

  return "myMenu";
}
