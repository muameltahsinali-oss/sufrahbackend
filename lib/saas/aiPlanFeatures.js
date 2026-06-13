import { AI_QUOTAS } from "./planContract";

/** @typedef {'starter'|'growth'} PlanSlug */

/**
 * Canonical AI capability copy + quotas (mirrors backend SubscriptionService).
 * @param {PlanSlug} slug
 */
export function aiQuotasForPlan(slug) {
  return AI_QUOTAS[slug] || AI_QUOTAS.starter;
}

/**
 * Detailed AI bullets for pricing / billing cards.
 * @param {PlanSlug} slug
 * @param {'en'|'ar'} locale
 */
export function getAiFeatureBullets(slug, locale = "ar") {
  const q = aiQuotasForPlan(slug);
  const isAr = locale === "ar";

  if (isAr) {
    return [
      {
        key: "ayan",
        title: `أيان — ${q.ayan} رسالة / شهر`,
        desc: "مساعد ذكي داخل لوحة التحكم: يجيب عن استخدام المنصة، يساعدك بإعداد القائمة، ويفتح تذكرة دعم عند الحاجة.",
      },
      {
        key: "photo_import",
        title: `استيراد من صور — ${q.photo_import} مرات / شهر`,
        desc: "ارفع صور قائمة مطبوعة أو PDF؛ يستخرج الأصناف والأسعار ويبني مسودة جاهزة للمراجعة.",
      },
      {
        key: "voice_import",
        title: `استيراد صوتي — ${q.voice_import} مرات / شهر`,
        desc: "انطق أسماء الأصناف والأسعار بصوتك؛ يحوّلها إلى أصناف منظمة داخل القائمة.",
      },
      {
        key: "ai_insight",
        title: `رؤى تحليلية — ${q.ai_insight} تقارير / شهر`,
        desc: "ملخصات ذكية لأداء المنيو: أكثر الأصناف طلباً، اتجاهات الطلبات، واقتراحات عملية.",
      },
    ];
  }

  return [
    {
      key: "ayan",
      title: `Ayan assistant — ${q.ayan} messages / month`,
      desc: "In-dashboard AI helper: answers how-to questions, guides menu setup, and can hand off to human support.",
    },
    {
      key: "photo_import",
      title: `Photo menu import — ${q.photo_import} runs / month`,
      desc: "Upload photos of a printed menu; AI extracts items and prices into an editable catalog draft.",
    },
    {
      key: "voice_import",
      title: `Voice menu import — ${q.voice_import} runs / month`,
      desc: "Speak item names and prices; AI turns them into structured menu entries.",
    },
    {
      key: "ai_insight",
      title: `Analytics insights — ${q.ai_insight} reports / month`,
      desc: "Smart summaries of menu performance: top sellers, order trends, and actionable tips.",
    },
  ];
}

/**
 * Rows for the billing comparison table (AI section).
 * @param {'en'|'ar'} locale
 */
export function getAiComparisonRows(locale = "ar") {
  const isAr = locale === "ar";
  const starter = aiQuotasForPlan("starter");
  const growth = aiQuotasForPlan("growth");

  return [
    {
      key: "ayan",
      label: isAr ? "أيان (مساعد ذكي)" : "Ayan (AI assistant)",
      hint: isAr ? "رسائل محادثة / شهر" : "Chat messages / month",
      starter: String(starter.ayan),
      growth: String(growth.ayan),
    },
    {
      key: "photo_import",
      label: isAr ? "استيراد قائمة من صور" : "Photo menu import",
      hint: isAr ? "جلسة استخراج / شهر" : "Extraction runs / month",
      starter: String(starter.photo_import),
      growth: String(growth.photo_import),
    },
    {
      key: "voice_import",
      label: isAr ? "استيراد قائمة صوتياً" : "Voice menu import",
      hint: isAr ? "جلسة إملاء / شهر" : "Dictation runs / month",
      starter: String(starter.voice_import),
      growth: String(growth.voice_import),
    },
    {
      key: "ai_insight",
      label: isAr ? "رؤى تحليلية بالذكاء الاصطناعي" : "AI analytics insights",
      hint: isAr ? "تقرير ملخّص / شهر" : "Summary reports / month",
      starter: String(starter.ai_insight),
      growth: String(growth.ai_insight),
    },
  ];
}
