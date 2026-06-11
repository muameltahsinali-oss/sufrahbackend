/**
 * Resolve dashboard page context from pathname for Ayan contextual awareness.
 */

function cleanPath(pathname) {
  return String(pathname || "").split("?")[0].replace(/\/+$/, "") || "/";
}

function detectDashboardType(path) {
  if (path.startsWith("/mall-dashboard")) return "mall";
  if (path.startsWith("/tenant-dashboard")) return "tenant";
  if (path.startsWith("/dashboard")) return "owner";
  if (path.startsWith("/admin")) return "admin";
  return "unknown";
}

function resolvePageName(path, dashboardType) {
  const routes = {
    "/dashboard": "overview",
    "/dashboard/orders": "orders",
    "/dashboard/analytics": "analytics",
    "/dashboard/billing": "billing",
    "/dashboard/support": "support",
    "/dashboard/ratings": "ratings",
    "/dashboard/templates": "templates",
    "/dashboard/create": "create_menu",
    "/dashboard/menu": "menu_workspace",
    "/dashboard/menu/qr": "qr_share",
    "/dashboard/menu/settings": "menu_settings",
    "/dashboard/menu/appearance": "menu_appearance",
    "/dashboard/menu/editor": "menu_editor",
    "/dashboard/menu/catalog": "menu_catalog",
    "/dashboard/menu/items": "menu_items",
    "/dashboard/settings/staff": "staff",
    "/tenant-dashboard": "overview",
    "/tenant-dashboard/orders": "orders",
    "/tenant-dashboard/menu/settings": "menu_settings",
    "/tenant-dashboard/settings/staff": "staff",
    "/tenant-dashboard/support": "support",
    "/mall-dashboard": "overview",
    "/mall-dashboard/restaurants": "restaurants",
    "/mall-dashboard/categories": "categories",
    "/mall-dashboard/announcements": "announcements",
    "/mall-dashboard/promotions": "mall_promotions",
    "/mall-dashboard/analytics": "analytics",
    "/mall-dashboard/billing": "billing",
    "/mall-dashboard/settings": "settings",
    "/mall-dashboard/qr": "qr",
    "/mall-dashboard/support": "support",
  };

  if (routes[path]) return routes[path];

  if (path === "/dashboard/menu" || path === "/tenant-dashboard/menu") return "menu_workspace";
  if (path.startsWith("/dashboard/menu/")) return path.replace(/^\//, "").replace(/\//g, "_");
  if (path.startsWith("/tenant-dashboard/menu")) return "menu_workspace";
  if (path.startsWith("/mall-dashboard/")) return path.replace("/mall-dashboard/", "mall_");

  return "unknown";
}

function resolveSection(pageName) {
  const map = {
    overview: "home",
    orders: "orders",
    analytics: "insights",
    billing: "settings",
    support: "support",
    ratings: "home",
    templates: "menu",
    create_menu: "menu",
    menu_workspace: "menu",
    menu_catalog: "menu",
    menu_items: "menu",
    menu_editor: "menu",
    menu_appearance: "menu",
    menu_settings: "settings",
    qr_share: "sharing",
    staff: "settings",
    restaurants: "operations",
    categories: "operations",
    announcements: "operations",
    promotions: "operations",
    settings: "settings",
    qr: "sharing",
    mall_promotions: "operations",
    mall_restaurants: "operations",
  };
  return map[pageName] || "general";
}

/**
 * @param {object} input
 * @param {string} [input.pathname]
 * @param {string|number|null} [input.menuId]
 * @param {string} [input.menuName]
 * @param {string|number|null} [input.selectedItemId]
 * @param {string} [input.selectedItemName]
 * @param {string} [input.audience]
 */
export function buildPageContext(input = {}) {
  const path = cleanPath(input.pathname);
  const dashboardType = detectDashboardType(path);
  const currentPage = resolvePageName(path, dashboardType);

  return {
    current_path: path,
    current_page: currentPage,
    current_section: resolveSection(currentPage),
    dashboard_type: input.audience || dashboardType,
    active_menu_id: input.menuId ?? null,
    active_menu_name: input.menuName || "",
    selected_item_id: input.selectedItemId ?? null,
    selected_item_name: input.selectedItemName || "",
  };
}

const PROMPTS_BY_PAGE = {
  orders: {
    ar: ["كيف أغيّر حالة الطلب؟", "لماذا لا تصل طلبات جديدة؟", "كيف أتابع الطلبات المباشرة؟"],
    en: ["How do I change order status?", "Why am I not getting new orders?", "How do live orders work?"],
  },
  billing: {
    ar: ["ما الفرق بين Free و Pro؟", "كيف أرقّي خطتي؟", "متى يتجدد اشتراكي؟"],
    en: ["What is the difference between Free and Pro?", "How do I upgrade?", "When does my subscription renew?"],
  },
  analytics: {
    ar: ["كيف أقرأ تحليلات قائمتي؟", "ما أكثر صنف يُشاهد؟", "ما توصيات الأسبوع؟"],
    en: ["How do I read my menu analytics?", "What is my top viewed item?", "What are this week's recommendations?"],
  },
  qr_share: {
    ar: ["كيف أحمّل QR؟", "كيف أشارك رابط القائمة؟", "أين أجد معاينة القائمة؟"],
    en: ["How do I download QR?", "How do I share my menu link?", "Where is menu preview?"],
  },
  menu_workspace: {
    ar: ["كيف أضيف صنفاً جديداً؟", "كيف أعدّل الأسعار؟", "لماذا قائمتي مغلقة؟"],
    en: ["How do I add a new item?", "How do I update prices?", "Why is my menu closed?"],
  },
  mall_promotions: {
    ar: ["كيف أضيف عرضاً مميزاً؟", "ما الفرق بين featured و sponsored؟", "كيف أرفع ظهور مطعم؟"],
    en: ["How do I add a featured promotion?", "What is sponsored placement?", "How do I boost a restaurant?"],
  },
  promotions: {
    ar: ["كيف أضيف عرضاً مميزاً؟", "كيف أختار مطعماً للترويج؟", "متى يظهر العرض؟"],
    en: ["How do I create a promotion?", "How do I pick a restaurant to promote?", "When does a promotion show?"],
  },
  support: {
    ar: ["كيف أتواصل مع الدعم البشري؟", "ما خطتي الحالية؟", "ابحث عن صنف في قائمتي"],
    en: ["How do I reach human support?", "What is my current plan?", "Search for an item in my menu"],
  },
  create_menu: {
    ar: ["أريد أسوي منيو جديد", "ساعدني أختار قالب", "أكمل إنشاء قائمتي"],
    en: ["I want to create a new menu", "Help me pick a template", "Resume my menu setup"],
  },
};

export function getContextualQuickPrompts(pageContext, locale = "ar") {
  const page = pageContext?.current_page || "overview";
  const lang = locale === "en" ? "en" : "ar";
  const specific = PROMPTS_BY_PAGE[page]?.[lang];
  if (specific?.length) return specific;

  const fallback = {
    ar: ["كيف أشارك QR؟", "ما خطتي الحالية؟", "قائمتي لا تظهر — ساعدني"],
    en: ["How do I share QR?", "What is my current plan?", "My menu is not showing — help me"],
  };
  return fallback[lang];
}

export function getPageContextHints(pageContext, locale = "ar") {
  const page = pageContext?.current_page;
  const isAr = locale !== "en";
  const hints = {
    orders: isAr
      ? "المستخدم في صفحة الطلبات المباشرة — ركّز على إدارة الطلبات وحالاتها."
      : "User is on live orders — focus on order management and statuses.",
    billing: isAr
      ? "المستخدم في صفحة الفوترة — ركّز على الخطط والاشتراك."
      : "User is on billing — focus on plans and subscription.",
    analytics: isAr
      ? "المستخدم في التحليلات — استخدم get_analytics_summary عند السؤال عن الأداء."
      : "User is on analytics — use get_analytics_summary for performance questions.",
    mall_promotions: isAr
      ? "المستخدم في عروض المول — ركّز على الترويج والمطاعم المميزة."
      : "User is on mall promotions — focus on featured restaurants and sponsorship.",
    promotions: isAr
      ? "المستخدم في العروض — ركّز على الترويج داخل المول."
      : "User is on promotions — focus on mall promotion tools.",
    create_menu: isAr
      ? "المستخدم يريد إنشاء قائمة — ابدأ معالج إنشاء القائمة المحادثي إن كان مالكاً."
      : "User wants to create a menu — start the conversational menu wizard if they are an owner.",
  };
  return hints[page] || "";
}
