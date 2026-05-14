import { PLAN_LIMITS } from "../permissions";
import { templatesAllowedForPlan } from "../../templates/registry";

export const PLAN_PRICE_IQD = {
  free: 0,
  pro: 25000,
};

function freeFeatures() {
  const limits = PLAN_LIMITS.free;
  const templatesCount = templatesAllowedForPlan("free").length;
  return {
    en: [
      `${limits.maxMenus} active menu`,
      `${templatesCount} templates included`,
      "QR + public menu link",
      `Up to ${limits.maxItems} items`,
    ],
    ar: [
      `${limits.maxMenus} قائمة فعالة`,
      `${templatesCount} قوالب متاحة`,
      "QR + رابط قائمة عام",
      `حتى ${limits.maxItems} صنف`,
    ],
  };
}

function proFeatures() {
  const limits = PLAN_LIMITS.pro;
  const templatesCount = templatesAllowedForPlan("pro").length;
  return {
    en: [
      "Unlimited menus",
      `All ${templatesCount} templates unlocked`,
      "Advanced visual editor",
      `Up to ${limits.maxItems.toLocaleString("en-US")} items + analytics`,
    ],
    ar: [
      "قوائم غير محدودة",
      `كل القوالب (${templatesCount}) متاحة`,
      "محرر مرئي متقدم",
      `حتى ${limits.maxItems.toLocaleString("ar-IQ")} صنف + تحليلات`,
    ],
  };
}

export function getPlanCatalog() {
  return [
    {
      id: "free",
      badge: { en: "Starter", ar: "بداية" },
      name: { en: "Starter", ar: "بداية" },
      summary: {
        en: "For small branches testing digital ordering.",
        ar: "للفروع الصغيرة التي تريد بدء الطلب الرقمي بسرعة.",
      },
      note: {
        en: "Perfect for one menu",
        ar: "مناسب لقائمة واحدة",
      },
      cta: { en: "Start free", ar: "ابدأ مجاناً" },
      priceIqd: PLAN_PRICE_IQD.free,
      period: { en: "/month", ar: "/شهرياً" },
      highlight: false,
      features: freeFeatures(),
    },
    {
      id: "pro",
      badge: { en: "Most popular", ar: "الأكثر طلباً" },
      name: { en: "Pro", ar: "Pro" },
      summary: {
        en: "For growing and multi-branch restaurants needing deeper operations.",
        ar: "للمطاعم المتوسعة ومتعددة الفروع التي تحتاج تشغيل أعمق.",
      },
      note: {
        en: "For growing and multi-branch operations",
        ar: "للمطاعم المتوسعة ومتعددة الفروع",
      },
      cta: { en: "Upgrade to Pro", ar: "الترقية إلى Pro" },
      priceIqd: PLAN_PRICE_IQD.pro,
      period: { en: "/month", ar: "/شهرياً" },
      highlight: true,
      features: proFeatures(),
    },
  ];
}
