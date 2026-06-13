import { PLAN_LIMITS } from "../permissions";
import { PLAN_PRICING, TRIAL_DAYS } from "./planContract";
import { templatesAllowedForPlan } from "../../templates/registryMeta";

function starterFeatures() {
  const limits = PLAN_LIMITS.starter;
  const templatesCount = templatesAllowedForPlan("starter").length;
  return {
    en: [
      `${TRIAL_DAYS}-day free trial`,
      `${limits.maxMenus} active menu`,
      `${templatesCount} starter templates`,
      "QR + public menu link",
      `Up to ${limits.maxItems} items`,
      "50 Ayan · 3 photo imports / month",
    ],
    ar: [
      `تجربة مجانية ${TRIAL_DAYS} يوم`,
      `${limits.maxMenus} قائمة فعالة`,
      `${templatesCount} قوالب Starter`,
      "QR + رابط قائمة عام",
      `حتى ${limits.maxItems} صنف`,
      "50 رسالة Ayan · 3 استيراد صور / شهر",
    ],
  };
}

function growthFeatures() {
  const limits = PLAN_LIMITS.growth;
  const templatesCount = templatesAllowedForPlan("growth").length;
  return {
    en: [
      "Unlimited menus",
      `All ${templatesCount} templates unlocked`,
      "Advanced visual editor + analytics",
      `Up to ${limits.maxItems} items`,
      "150 Ayan · 10 photo imports / month",
    ],
    ar: [
      "قوائم غير محدودة",
      `كل القوالب (${templatesCount})`,
      "محرر متقدم + تحليلات",
      `حتى ${limits.maxItems} صنف`,
      "150 رسالة Ayan · 10 استيراد صور / شهر",
    ],
  };
}

export function getPlanCatalog() {
  const starter = PLAN_PRICING.starter;
  const growth = PLAN_PRICING.growth;

  return [
    {
      id: "starter",
      slug: "starter",
      badge: { en: "Starter", ar: "Starter" },
      name: starter.name,
      summary: {
        en: "For single-branch restaurants getting started digitally.",
        ar: "للمطاعم ذات الفرع الواحد التي تبدأ رقمياً.",
      },
      note: {
        en: `${TRIAL_DAYS}-day trial included`,
        ar: `تتضمن تجربة ${TRIAL_DAYS} يوم`,
      },
      cta: { en: "Start trial", ar: "ابدأ التجربة" },
      priceIqd: starter.priceIqdAnnual,
      priceUsdAnnual: starter.priceUsdAnnual,
      period: { en: "/year", ar: "/سنوياً" },
      highlight: false,
      features: starterFeatures(),
    },
    {
      id: "growth",
      slug: "growth",
      badge: { en: "Most popular", ar: "الأكثر طلباً" },
      name: growth.name,
      summary: {
        en: "For growing restaurants needing analytics and multiple menus.",
        ar: "للمطاعم المتوسعة التي تحتاج تحليلات وقوائم متعددة.",
      },
      note: {
        en: "Best for multi-branch operations",
        ar: "الأفضل للفروع المتعددة",
      },
      cta: { en: "Choose Growth", ar: "اختر Growth" },
      priceIqd: growth.priceIqdAnnual,
      priceUsdAnnual: growth.priceUsdAnnual,
      period: { en: "/year", ar: "/سنوياً" },
      highlight: true,
      features: growthFeatures(),
    },
  ];
}

export { TRIAL_DAYS, PLAN_PRICING };
