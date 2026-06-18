/**
 * Intent registry for Ayan v2 fast path.
 * tier: 0 = static, 1 = analytics, 2 = diagnostics, 3 = free AI (Gemini)
 */

export const AYAN_INTENTS = [
  {
    id: "menu_not_showing",
    tier: 2,
    workflowId: "diagnose_menu_visibility",
    exact: [
      "قائمتي لا تظهر ساعدني",
      "قائمتي لا تظهر",
      "لماذا قائمتي مغلقة",
      "my menu is not showing help me",
      "my menu is not showing",
      "why is my menu closed",
    ],
    synonyms: [
      "القائمه ما تطلع",
      "المنيو ما يبان",
      "القائمة لا تظهر",
      "menu not visible",
      "menu not showing",
    ],
  },
  {
    id: "orders_not_arriving",
    tier: 2,
    workflowId: "diagnose_orders_issue",
    exact: [
      "لماذا لا تصل طلبات جديدة",
      "why am i not getting new orders",
    ],
    synonyms: [
      "ما توصل طلبات",
      "الطلبات ما تجي",
      "no new orders",
      "orders not working",
    ],
  },
  {
    id: "share_qr",
    tier: 0,
    workflowId: "static_share_qr",
    exact: [
      "كيف اشارك qr",
      "كيف اشارك رابط القائمة",
      "how do i share qr",
      "how do i share my menu link",
    ],
    synonyms: [
      "شارك القائمة",
      "رابط المنيو",
      "share menu link",
      "share qr code",
    ],
  },
  {
    id: "download_qr",
    tier: 0,
    workflowId: "static_download_qr",
    exact: [
      "كيف احمل qr",
      "how do i download qr",
    ],
    synonyms: [
      "تحميل qr",
      "تحميل الرمز",
      "download qr",
    ],
  },
  {
    id: "current_plan",
    tier: 0,
    workflowId: "static_current_plan",
    exact: [
      "ما خطتي الحالية",
      "what is my current plan",
    ],
    synonyms: [
      "خطتي",
      "اشتراكي",
      "my plan",
      "current subscription",
    ],
  },
  {
    id: "most_viewed",
    tier: 1,
    workflowId: "analytics_most_viewed",
    exact: [
      "ما اكثر صنف يشاهد",
      "what is my top viewed item",
    ],
    synonyms: [
      "اكثر صنف مشاهده",
      "الاكثر مشاهدة",
      "top viewed",
      "most viewed item",
      "popular item",
    ],
  },
  {
    id: "analyze_menu",
    tier: 1,
    workflowId: "analytics_summary",
    exact: [
      "كيف اقرا تحليلات قائمتي",
      "how do i read my menu analytics",
    ],
    synonyms: [
      "حلل قائمتي",
      "تحليل القائمة",
      "analyze my menu",
      "menu analytics summary",
    ],
  },
  {
    id: "improve_sales",
    tier: 1,
    workflowId: "analytics_sales_tips",
    exact: [
      "كيف احسن المبيعات",
      "how can i improve sales",
    ],
    synonyms: [
      "تحسين المبيعات",
      "زيادة الطلبات",
      "زيادة المبيعات",
      "كيف ارفع المبيعات",
      "boost sales",
      "increase orders",
      "improve sales",
    ],
  },
  {
    id: "delivery_configuration",
    tier: 2,
    workflowId: "diagnose_delivery_configuration",
    exact: [
      "كيف اضبط التوصيل",
      "مناطق التوصيل",
      "how do i configure delivery",
      "delivery zones setup",
    ],
    synonyms: [
      "التوصيل للمنزل",
      "اعداد التوصيل",
      "delivery areas",
      "delivery configuration",
      "configure delivery zones",
    ],
  },
  {
    id: "qr_issue",
    tier: 2,
    workflowId: "diagnose_qr_issue",
    exact: [],
    synonyms: [
      "qr لا يعمل",
      "الرمز ما يشتغل",
      "qr not working",
      "qr scan issue",
    ],
  },
];
