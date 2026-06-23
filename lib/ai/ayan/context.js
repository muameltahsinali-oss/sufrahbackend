import {
  apiFetch,
  fetchMenuCategories,
  fetchMenuRecord,
  sliceCategoriesForContext,
} from "./menuData";
import { buildPageContext } from "./pageContext";
import { ayanContextCacheKey, withAyanContextCache } from "./contextCache";

function summarizeSettings(settings) {
  if (!settings || typeof settings !== "object") return {};
  return {
    currency: settings.currency,
    accepting_orders: settings.accepting_orders,
    layout: settings.layout,
    layoutMode: settings.layoutMode,
    primaryColor: settings.primaryColor,
  };
}

function isScheduleClosed(settings) {
  const hours = settings?.operating_hours;
  if (!Array.isArray(hours) || !hours.length) return false;
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: settings.timezone || "Asia/Baghdad",
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(new Date());
    const weekday = parts.find((p) => p.type === "weekday")?.value?.toLowerCase() || "";
    const hour = parts.find((p) => p.type === "hour")?.value || "00";
    const minute = parts.find((p) => p.type === "minute")?.value || "00";
    const current = `${hour}:${minute}`;
    const today = hours.find((row) => String(row?.day || "").toLowerCase() === weekday);
    if (!today || today.closed) return true;
    if (today.open && current < today.open) return true;
    if (today.close && current > today.close) return true;
  } catch {
    return false;
  }
  return false;
}

async function buildAyanContextInner({
  token,
  user,
  audience,
  menuId,
  locale,
  pageContextInput = null,
  includeCategories = false,
}) {
  const role = String(user?.role || "owner").toLowerCase();
  const plan = String(user?.plan || "starter").toLowerCase();
  const subscriptionStatus = String(user?.subscription_status || "active").toLowerCase();

  const context = {
    audience: audience || role,
    locale: locale === "en" ? "en" : "ar",
    user: {
      id: user?.id,
      name: user?.name,
      role,
      plan,
      subscription_status: subscriptionStatus,
    },
    menus: [],
    activeMenu: null,
    mall: null,
    page: null,
    permissions: {
      can_change_template: role === "owner" && audience !== "tenant" && audience !== "mall",
      can_manage_billing: ["owner", "mall_owner"].includes(role),
      can_edit_items: ["owner", "cashier", "tenant"].includes(audience) || role === "owner",
      can_toggle_orders: (["owner", "tenant"].includes(audience) || role === "owner") && audience !== "mall",
      can_create_items: (["owner", "cashier", "tenant"].includes(audience) || role === "owner") && audience !== "mall",
      can_manage_categories:
        (["owner", "tenant"].includes(audience) || role === "owner") && audience !== "mall" && role !== "cashier",
      can_view_analytics: ["owner", "tenant"].includes(audience) || role === "owner",
      can_run_diagnostics: audience !== "mall" || role === "mall_owner",
      can_create_menu_wizard: role === "owner" && audience === "owner",
    },
  };

  if (audience === "mall" || role === "mall_owner") {
    const mallSettings = await apiFetch(token, "/v2/mall-dashboard/settings");
    const overview = await apiFetch(token, "/v2/mall-dashboard/overview");
    context.mall = {
      name: mallSettings?.mall?.name,
      slug: mallSettings?.mall?.slug,
      restaurants_count: overview?.restaurants_count ?? overview?.stats?.restaurants_count,
    };
    context.permissions.can_edit_items = false;
    context.permissions.can_create_items = false;
    context.permissions.can_manage_categories = false;
    context.permissions.can_toggle_orders = false;
    context.permissions.can_change_template = false;
    context.permissions.can_create_menu_wizard = false;
    context.permissions.can_view_analytics = true;
    context.page = buildPageContext({
      ...pageContextInput,
      audience: "mall",
      menuId: null,
      menuName: context.mall?.name,
    });
    return context;
  }

  const menusRaw = await apiFetch(token, "/menus");
  const menus = Array.isArray(menusRaw) ? menusRaw : menusRaw?.menus ?? [];
  context.menus = menus.map((m) => ({
    id: m.id,
    name: m.name,
  }));

  const activeId = menuId || pageContextInput?.menuId || menus[0]?.id;
  let activeName = "";

  if (activeId) {
    const menu = await fetchMenuRecord(token, activeId);
    if (menu) {
      activeName = menu.name || "";
      const settings = summarizeSettings(menu.settings);
      context.activeMenu = {
        id: menu.id,
        name: menu.name,
        slug: menu.slug,
        template: menu.template,
        mode: menu.mode,
        is_mall_restaurant: Boolean(menu.is_mall_restaurant),
        settings,
        schedule_closed: isScheduleClosed(menu.settings || {}),
        categories: [],
        total_categories: null,
        total_items: menu.items_count ?? menu.item_count ?? null,
      };

      if (includeCategories) {
        const categories = await fetchMenuCategories(token, activeId);
        const sliced = sliceCategoriesForContext(categories);
        context.activeMenu.categories = sliced.map((c) => ({
          id: c.id,
          name: c.name,
        }));
        context.activeMenu.total_categories = categories.length;
      }

      if (context.activeMenu.is_mall_restaurant) {
        context.permissions.can_change_template = false;
      }
    }
  }

  if (role === "cashier") {
    context.permissions.can_manage_billing = false;
    context.permissions.can_change_template = false;
    context.permissions.can_create_menu_wizard = false;
  }

  if (audience === "tenant" || role === "tenant") {
    context.permissions.can_create_menu_wizard = false;
  }

  context.menu_count = context.menus.length;

  context.page = buildPageContext({
    ...pageContextInput,
    audience,
    menuId: activeId,
    menuName: activeName || context.activeMenu?.name,
  });

  return context;
}

/**
 * Build a compact user context snapshot for Ayan (server-side only).
 * @param {object} params
 * @param {boolean} [params.includeCategories] - load category list (wizard / menu tools)
 * @param {boolean} [params.useCache=true]
 */
export async function buildAyanContext({
  token,
  user,
  audience,
  menuId,
  locale,
  pageContextInput = null,
  includeCategories = false,
  useCache = true,
}) {
  const loader = () =>
    buildAyanContextInner({
      token,
      user,
      audience,
      menuId,
      locale,
      pageContextInput,
      includeCategories,
    });

  if (!useCache || !user?.id) {
    return loader();
  }

  const key = ayanContextCacheKey(user.id, menuId, audience);
  return withAyanContextCache(key, loader);
}

/** Lazy-load categories into an existing context (e.g. when wizard activates mid-chat). */
export async function hydrateActiveMenuCategories(token, context) {
  const menuId = context?.activeMenu?.id;
  if (!menuId || !context.activeMenu) return context;

  if (Array.isArray(context.activeMenu.categories) && context.activeMenu.categories.length > 0) {
    return context;
  }

  const categories = await fetchMenuCategories(token, menuId);
  const sliced = sliceCategoriesForContext(categories);
  context.activeMenu.categories = sliced.map((c) => ({
    id: c.id,
    name: c.name,
  }));
  context.activeMenu.total_categories = categories.length;
  return context;
}
