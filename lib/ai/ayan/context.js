import { buildApiUrl } from "../../api/config";

async function apiFetch(token, path) {
  const res = await fetch(buildApiUrl(path), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) return null;
  return json?.data ?? json;
}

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

/**
 * Build a compact user context snapshot for Ayan (server-side only).
 */
export async function buildAyanContext({ token, user, audience, menuId, locale }) {
  const role = String(user?.role || "owner").toLowerCase();
  const plan = String(user?.plan || "free").toLowerCase();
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
    permissions: {
      can_change_template: role === "owner" && audience !== "tenant",
      can_manage_billing: ["owner", "mall_owner"].includes(role),
      can_edit_items: ["owner", "cashier", "tenant"].includes(audience) || role === "owner",
      can_toggle_orders: ["owner", "tenant"].includes(audience) || role === "owner",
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
    return context;
  }

  const menusRaw = await apiFetch(token, "/menus");
  const menus = Array.isArray(menusRaw) ? menusRaw : menusRaw?.menus ?? [];
  context.menus = menus.map((m) => ({
    id: m.id,
    name: m.name,
    slug: m.slug,
    template: m.template,
    is_mall_restaurant: Boolean(m.is_mall_restaurant),
    item_count: m.items_count ?? m.item_count,
  }));

  const activeId = menuId || menus[0]?.id;
  if (!activeId) return context;

  const menu = await apiFetch(token, `/menus/${activeId}`);
  if (!menu) return context;

  const itemsRaw = await apiFetch(token, `/menus/${activeId}/items`);
  const items = Array.isArray(itemsRaw) ? itemsRaw : itemsRaw?.items ?? [];
  const categoriesRaw = await apiFetch(token, `/menus/${activeId}/categories`);
  const categories = Array.isArray(categoriesRaw) ? categoriesRaw : categoriesRaw?.categories ?? [];

  context.activeMenu = {
    id: menu.id,
    name: menu.name,
    slug: menu.slug,
    template: menu.template,
    is_mall_restaurant: Boolean(menu.is_mall_restaurant),
    settings: summarizeSettings(menu.settings),
    categories: categories.slice(0, 20).map((c) => ({
      id: c.id,
      name: c.name,
      items_count: Array.isArray(c.items) ? c.items.length : undefined,
    })),
    items_sample: items.slice(0, 30).map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      available: item.available,
      category_id: item.category_id,
    })),
    total_items: items.length,
    total_categories: categories.length,
  };

  if (context.activeMenu.is_mall_restaurant) {
    context.permissions.can_change_template = false;
  }

  if (role === "cashier") {
    context.permissions.can_manage_billing = false;
    context.permissions.can_change_template = false;
  }

  return context;
}
