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
    "/dashboard/settings/connector": "connector",
    "/dashboard/account": "account_profile",
    "/tenant-dashboard": "overview",
    "/tenant-dashboard/orders": "orders",
    "/tenant-dashboard/account": "account_profile",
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
    "/mall-dashboard/account": "account_profile",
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
    account_profile: "settings",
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

const PROMPT_ENTRIES_BY_PAGE = {
  overview: {
    ar: [
      { text: "كيف أحسّن المبيعات؟", workflowId: "analytics_sales_tips" },
      { text: "كيف أشارك QR؟", workflowId: "static_share_qr" },
      { text: "ما خطتي الحالية؟", workflowId: "static_current_plan" },
    ],
    en: [
      { text: "How can I improve sales?", workflowId: "analytics_sales_tips" },
      { text: "How do I share QR?", workflowId: "static_share_qr" },
      { text: "What is my current plan?", workflowId: "static_current_plan" },
    ],
  },
  orders: {
    ar: [
      { text: "كيف أغيّر حالة الطلب؟" },
      { text: "لماذا لا تصل طلبات جديدة؟", workflowId: "diagnose_orders_issue" },
      { text: "كيف أتابع الطلبات المباشرة؟" },
    ],
    en: [
      { text: "How do I change order status?" },
      { text: "Why am I not getting new orders?", workflowId: "diagnose_orders_issue" },
      { text: "How do live orders work?" },
    ],
  },
  billing: {
    ar: [
      { text: "ما الفرق بين Free و Pro؟" },
      { text: "كيف أرقّي خطتي؟" },
      { text: "متى يتجدد اشتراكي؟" },
    ],
    en: [
      { text: "What is the difference between Free and Pro?" },
      { text: "How do I upgrade?" },
      { text: "When does my subscription renew?" },
    ],
  },
  analytics: {
    ar: [
      { text: "كيف أقرأ تحليلات قائمتي؟", workflowId: "analytics_summary" },
      { text: "كيف أحسّن المبيعات؟", workflowId: "analytics_sales_tips" },
      { text: "ما أكثر صنف يُشاهد؟", workflowId: "analytics_most_viewed" },
    ],
    en: [
      { text: "How do I read my menu analytics?", workflowId: "analytics_summary" },
      { text: "How can I improve sales?", workflowId: "analytics_sales_tips" },
      { text: "What is my top viewed item?", workflowId: "analytics_most_viewed" },
    ],
  },
  qr_share: {
    ar: [
      { text: "كيف أحمّل QR؟", workflowId: "static_download_qr" },
      { text: "كيف أشارك رابط القائمة؟", workflowId: "static_share_qr" },
      { text: "أين أجد معاينة القائمة؟" },
    ],
    en: [
      { text: "How do I download QR?", workflowId: "static_download_qr" },
      { text: "How do I share my menu link?", workflowId: "static_share_qr" },
      { text: "Where is menu preview?" },
    ],
  },
  menu_workspace: {
    ar: [
      { text: "كيف أضيف صنفاً جديداً؟" },
      { text: "كيف أعدّل الأسعار؟" },
      { text: "لماذا قائمتي مغلقة؟", workflowId: "diagnose_menu_visibility" },
    ],
    en: [
      { text: "How do I add a new item?" },
      { text: "How do I update prices?" },
      { text: "Why is my menu closed?", workflowId: "diagnose_menu_visibility" },
    ],
  },
  mall_promotions: {
    ar: [
      { text: "كيف أضيف عرضاً مميزاً؟" },
      { text: "ما الفرق بين featured و sponsored؟" },
      { text: "كيف أرفع ظهور مطعم؟" },
    ],
    en: [
      { text: "How do I add a featured promotion?" },
      { text: "What is sponsored placement?" },
      { text: "How do I boost a restaurant?" },
    ],
  },
  promotions: {
    ar: [
      { text: "كيف أضيف عرضاً مميزاً؟" },
      { text: "كيف أختار مطعماً للترويج؟" },
      { text: "متى يظهر العرض؟" },
    ],
    en: [
      { text: "How do I create a promotion?" },
      { text: "How do I pick a restaurant to promote?" },
      { text: "When does a promotion show?" },
    ],
  },
  support: {
    ar: [
      { text: "كيف أتواصل مع الدعم البشري؟" },
      { text: "ما خطتي الحالية؟", workflowId: "static_current_plan" },
      { text: "ابحث عن صنف في قائمتي" },
    ],
    en: [
      { text: "How do I reach human support?" },
      { text: "What is my current plan?", workflowId: "static_current_plan" },
      { text: "Search for an item in my menu" },
    ],
  },
  create_menu: {
    ar: [
      { text: "أريد أسوي منيو جديد" },
      { text: "ساعدني أختار قالب" },
      { text: "أكمل إنشاء قائمتي" },
    ],
    en: [
      { text: "I want to create a new menu" },
      { text: "Help me pick a template" },
      { text: "Resume my menu setup" },
    ],
  },
};

const FALLBACK_ENTRIES = {
  ar: [
    { text: "كيف أحسّن المبيعات؟", workflowId: "analytics_sales_tips" },
    { text: "كيف أشارك QR؟", workflowId: "static_share_qr" },
    { text: "ما خطتي الحالية؟", workflowId: "static_current_plan" },
  ],
  en: [
    { text: "How can I improve sales?", workflowId: "analytics_sales_tips" },
    { text: "How do I share QR?", workflowId: "static_share_qr" },
    { text: "What is my current plan?", workflowId: "static_current_plan" },
  ],
};

/** @returns {{ text: string, workflowId?: string }[]} */
export function getContextualQuickPromptEntries(pageContext, locale = "ar") {
  const page = pageContext?.current_page || "overview";
  const lang = locale === "en" ? "en" : "ar";
  const specific = PROMPT_ENTRIES_BY_PAGE[page]?.[lang];
  if (specific?.length) return specific;
  return FALLBACK_ENTRIES[lang];
}

export function getContextualQuickPrompts(pageContext, locale = "ar") {
  return getContextualQuickPromptEntries(pageContext, locale).map((entry) => entry.text);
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
