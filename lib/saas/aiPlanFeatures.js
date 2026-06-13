import { AI_QUOTAS, IMPORT_RATE_LIMIT } from "./planContract";

/** @typedef {'starter'|'growth'} PlanSlug */

/**
 * Canonical AI capability copy + quotas (mirrors backend SubscriptionService).
 * @param {PlanSlug} slug
 */
export function aiQuotasForPlan(slug) {
  return AI_QUOTAS[slug] || AI_QUOTAS.starter;
}

const cooldownNote = {
  ar: `بعد كل ${IMPORT_RATE_LIMIT.pairSize} عمليات استيراد (صور أو صوت) يلزم الانتظار ${IMPORT_RATE_LIMIT.cooldownMinutes} دقيقة.`,
  en: `After every ${IMPORT_RATE_LIMIT.pairSize} imports (photo or voice), wait ${IMPORT_RATE_LIMIT.cooldownMinutes} minutes before the next one.`,
};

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
        desc: "مساعد ذكي داخل لوحة التحكم: إرشادات الاستخدام، مساعدة إعداد القائمة، والتحويل للدعم البشري.",
      },
      {
        key: "photo_import",
        title: `استيراد من صور — ${q.photo_import} مرات / شهر`,
        desc: `رفع صور قائمة مطبوعة؛ يستخرج الأصناف والأسعار تلقائياً. ${cooldownNote.ar}`,
      },
      {
        key: "voice_import",
        title: `استيراد صوتي/نصي — ${q.voice_import} مرات / شهر`,
        desc: `إملاء أو كتابة الأصناف؛ يحوّلها لمسودة منظمة. ${cooldownNote.ar}`,
      },
      {
        key: "ai_insight",
        title: `تقارير AI للتحليلات — ${q.ai_insight} / شهر`,
        desc: "ملخصات ذكية لأداء المنيو (الأكثر مبيعاً، الفرص، المخاطر). باقي لوحة التحليلات متاحة بدون حد.",
      },
    ];
  }

  return [
    {
      key: "ayan",
      title: `Ayan assistant — ${q.ayan} messages / month`,
      desc: "In-dashboard AI helper for how-to guidance, menu setup, and support handoff.",
    },
    {
      key: "photo_import",
      title: `Photo menu import — ${q.photo_import} runs / month`,
      desc: `Upload menu photos; AI extracts items and prices. ${cooldownNote.en}`,
    },
    {
      key: "voice_import",
      title: `Voice/text menu import — ${q.voice_import} runs / month`,
      desc: `Dictate or type items; AI builds a structured draft. ${cooldownNote.en}`,
    },
    {
      key: "ai_insight",
      title: `AI analytics reports — ${q.ai_insight} / month`,
      desc: "Smart performance summaries (top sellers, opportunities, risks). Standard analytics charts stay unlimited.",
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
      hint: isAr ? `حتى ${starter.photo_import} / شهر · cooldown بعد كل ${IMPORT_RATE_LIMIT.pairSize}` : `Up to ${starter.photo_import}/mo · cooldown every ${IMPORT_RATE_LIMIT.pairSize} imports`,
      starter: String(starter.photo_import),
      growth: String(growth.photo_import),
    },
    {
      key: "voice_import",
      label: isAr ? "استيراد قائمة صوتياً/نصياً" : "Voice/text menu import",
      hint: isAr ? `حتى ${starter.voice_import} / شهر · cooldown مشترك مع الصور` : `Up to ${starter.voice_import}/mo · shared cooldown with photo`,
      starter: String(starter.voice_import),
      growth: String(growth.voice_import),
    },
    {
      key: "ai_insight",
      label: isAr ? "تقارير AI (تبويب الرؤى)" : "AI insight reports",
      hint: isAr ? "تقرير ملخّص / شهر · باقي التحليلات مفتوحة" : "Summary report / month · charts unlimited",
      starter: String(starter.ai_insight),
      growth: String(growth.ai_insight),
    },
    {
      key: "analytics_dashboard",
      label: isAr ? "لوحة التحليلات (بدون AI)" : "Analytics dashboard (non-AI)",
      hint: isAr ? "مخططات، طلبات، إيرادات" : "Charts, orders, revenue",
      starter: isAr ? "مفتوح" : "Unlimited",
      growth: isAr ? "مفتوح" : "Unlimited",
    },
  ];
}

export { IMPORT_RATE_LIMIT };
