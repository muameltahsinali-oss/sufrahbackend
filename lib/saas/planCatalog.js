import { PLAN_LIMITS } from "../permissions";
import { PLAN_PRICING, TRIAL_DAYS } from "./planContract";
import { templatesAllowedForPlan } from "../../templates/registryMeta";

function coreFeatures(slug) {
  const limits = PLAN_LIMITS[slug];
  const templatesCount = templatesAllowedForPlan(slug).length;

  if (slug === "starter") {
    return {
      en: [
        `${TRIAL_DAYS}-day free trial`,
        `${limits.maxMenus} active menu`,
        `${templatesCount} starter templates`,
        "QR code + public menu link",
        `Up to ${limits.maxItems} menu items`,
      ],
      ar: [
        `تجربة مجانية ${TRIAL_DAYS} يوم`,
        `${limits.maxMenus} قائمة فعّالة`,
        `${templatesCount} قوالب Starter`,
        "رمز QR + رابط قائمة عامة",
        `حتى ${limits.maxItems} صنف في القائمة`,
        "لوحة تحليلات كاملة (مخططات وطلبات)",
      ],
    };
  }

  return {
    en: [
      "Unlimited active menus",
      `All ${templatesCount} templates unlocked`,
      "Advanced visual editor",
      "Analytics dashboard & reports",
      `Up to ${limits.maxItems} menu items`,
      "Full analytics dashboard (charts & orders)",
    ],
    ar: [
      "قوائم نشطة غير محدودة",
      `كل القوالب (${templatesCount}) متاحة`,
      "محرر مرئي متقدّم",
      "لوحة تحليلات وتقارير",
      `حتى ${limits.maxItems} صنف في القائمة`,
    ],
  };
}

function starterFeatures() {
  return coreFeatures("starter");
}

function growthFeatures() {
  return coreFeatures("growth");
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
      coreFeatures: starterFeatures(),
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
      coreFeatures: growthFeatures(),
    },
  ];
}

export { TRIAL_DAYS, PLAN_PRICING };
