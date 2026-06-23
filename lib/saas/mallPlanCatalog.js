import {
  MALL_PLAN_LIMITS,
  MALL_PLAN_PRICING,
  MALL_PLAN_SLUGS,
} from "./planContract";

function formatLimit(n, isAr) {
  return Number(n) >= 999 ? (isAr ? "غير محدود" : "Unlimited") : String(n ?? 0);
}

function coreFeatures(slug, isAr) {
  const limits = MALL_PLAN_LIMITS[slug] || MALL_PLAN_LIMITS.mall_basic;
  const restaurants = formatLimit(limits.maxRestaurants, isAr);
  const promotions = formatLimit(limits.maxPromotions, isAr);
  const categories = formatLimit(limits.maxCategories, isAr);

  const shared = isAr
    ? [
        `حتى ${restaurants} مطعم داخل المول`,
        `حتى ${promotions} عرض/إعلان مميز`,
        `حتى ${categories} تصنيف للمول`,
        "QR واحد لكل مطاعم المول",
        "لوحة تحكم لكل مطعم (tenant)",
        "إعلانات وتحليلات على مستوى المول",
      ]
    : [
        `Up to ${restaurants} restaurants in the mall`,
        `Up to ${promotions} featured promotions`,
        `Up to ${categories} mall categories`,
        "One QR for all mall restaurants",
        "Tenant dashboard per brand",
        "Mall-wide announcements & analytics",
      ];

  if (slug === "mall_enterprise") {
    return isAr
      ? [
          ...shared.slice(0, 3).map((line) => line.replace(/^حتى /, "")),
          ...shared.slice(3),
          "دعم أولوية وإعداد مخصص",
        ]
      : [
          "Unlimited restaurants in the mall",
          "Unlimited featured promotions",
          "Unlimited mall categories",
          ...shared.slice(3),
          "Priority support & custom onboarding",
        ];
  }

  if (slug === "mall_pro") {
    return [
      ...shared,
      isAr ? "عروض مميزة وإعلانات داخل المول" : "Featured & sponsored placements",
    ];
  }

  return shared;
}

function summaryFor(slug) {
  if (slug === "mall_enterprise") {
    return {
      en: "For large malls and food courts with many brands.",
      ar: "للمولات الكبيرة ومناطق الطعام بعدد علامات كبير.",
    };
  }
  if (slug === "mall_pro") {
    return {
      en: "For growing malls that need more restaurants and promotions.",
      ar: "للمولات المتوسعة التي تحتاج مطاعم وعروضاً أكثر.",
    };
  }
  return {
    en: "For single food courts getting started with a digital mall.",
    ar: "للمولات ومناطق الطعام التي تبدأ رقمياً.",
  };
}

function noteFor(slug) {
  if (slug === "mall_enterprise") {
    return { en: "Custom limits on request", ar: "حدود مخصصة عند الطلب" };
  }
  return { en: "Billed annually in IQD", ar: "فوترة سنوية بالدينار" };
}

/**
 * Mall owner billing catalog — mall_basic / mall_pro / mall_enterprise only.
 */
export function getMallPlanCatalog() {
  return MALL_PLAN_SLUGS.map((slug) => {
    const pricing = MALL_PLAN_PRICING[slug];
    const features = {
      en: coreFeatures(slug, false),
      ar: coreFeatures(slug, true),
    };

    return {
      id: slug,
      slug,
      badge:
        slug === "mall_pro"
          ? { en: "Most popular", ar: "الأكثر طلباً" }
          : { en: pricing.name.en, ar: pricing.name.ar },
      name: pricing.name,
      summary: summaryFor(slug),
      note: noteFor(slug),
      cta: {
        en: slug === "mall_enterprise" ? "Contact sales" : "Subscribe",
        ar: slug === "mall_enterprise" ? "تواصل مع المبيعات" : "اشترك",
      },
      priceIqd: pricing.priceIqdAnnual,
      priceUsdAnnual: pricing.priceUsdAnnual,
      period: { en: "/year", ar: "/سنوياً" },
      highlight: slug === "mall_pro",
      features,
      coreFeatures: features,
      limits: MALL_PLAN_LIMITS[slug],
    };
  });
}

/**
 * Rows for mall plan comparison table (3 tiers).
 * @param {boolean} isAr
 */
export function getMallComparisonRows(isAr) {
  const fmt = (slug, key) => formatLimit(MALL_PLAN_LIMITS[slug][key], isAr);

  return [
    {
      key: "restaurants",
      label: isAr ? "المطاعم داخل المول" : "Restaurants in mall",
      mall_basic: fmt("mall_basic", "maxRestaurants"),
      mall_pro: fmt("mall_pro", "maxRestaurants"),
      mall_enterprise: fmt("mall_enterprise", "maxRestaurants"),
    },
    {
      key: "promotions",
      label: isAr ? "العروض والإعلانات المميزة" : "Featured promotions",
      mall_basic: fmt("mall_basic", "maxPromotions"),
      mall_pro: fmt("mall_pro", "maxPromotions"),
      mall_enterprise: fmt("mall_enterprise", "maxPromotions"),
    },
    {
      key: "categories",
      label: isAr ? "تصنيفات المول" : "Mall categories",
      mall_basic: fmt("mall_basic", "maxCategories"),
      mall_pro: fmt("mall_pro", "maxCategories"),
      mall_enterprise: fmt("mall_enterprise", "maxCategories"),
    },
    {
      key: "qr",
      label: isAr ? "QR موحّد للمول" : "Unified mall QR",
      mall_basic: isAr ? "مشمول" : "Included",
      mall_pro: isAr ? "مشمول" : "Included",
      mall_enterprise: isAr ? "مشمول" : "Included",
    },
    {
      key: "tenant",
      label: isAr ? "لوحات المستأجرين" : "Tenant dashboards",
      mall_basic: isAr ? "مشمول" : "Included",
      mall_pro: isAr ? "مشمول" : "Included",
      mall_enterprise: isAr ? "مشمول" : "Included",
    },
    {
      key: "analytics",
      label: isAr ? "تحليلات المول" : "Mall analytics",
      mall_basic: isAr ? "مشمول" : "Included",
      mall_pro: isAr ? "مشمول" : "Included",
      mall_enterprise: isAr ? "مشمول" : "Included",
    },
  ];
}
