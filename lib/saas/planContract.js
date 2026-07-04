/**
 * Canonical restaurant plan contract (Starter / Growth).
 * Mirror metadata in backend config/plans.php for API enforcement.
 * Import cooldown toggle: AI_IMPORT_COOLDOWN_ENABLED on Laravel (sufrahlogic).
 */

export const TRIAL_DAYS = 14;

export const PLAN_SLUGS = /** @type {const} */ (["starter", "growth"]);

export const PLAN_PRICING = {
  starter: {
    slug: "starter",
    name: { en: "Starter", ar: "Starter" },
    priceUsdAnnual: 200,
    priceIqdAnnual: 260_000,
    interval: "year",
  },
  growth: {
    slug: "growth",
    name: { en: "Growth", ar: "Growth" },
    priceUsdAnnual: 300,
    // TEMP: Al-Qaseh prod test — revert to 390_000 after testing (see scripts/set-growth-test-price.mjs)
    priceIqdAnnual: 1_000,
    interval: "year",
  },
};

export const PLAN_LIMITS = {
  starter: {
    maxMenus: 1,
    maxItems: 150,
    templateTier: "starter",
  },
  growth: {
    maxMenus: 999,
    maxItems: 500,
    templateTier: "growth",
  },
};

export const AI_QUOTAS = {
  starter: {
    ayan: 100,
    photo_import: 9,
    voice_import: 15,
    ai_insight: 2,
  },
  growth: {
    ayan: 300,
    photo_import: 25,
    voice_import: 35,
    ai_insight: 8,
  },
};

export const IMPORT_RATE_LIMIT = {
  pairSize: 2,
  cooldownMinutes: 60,
};

export const FEATURE_PLANS = {
  analytics: ["starter", "growth"],
  ai_insight: ["starter", "growth"],
  advanced_editor: ["growth"],
  multiple_menus: ["growth"],
  all_templates: ["growth"],
};

/** @type {Record<string, keyof typeof PLAN_LIMITS>} */
export const MALL_PLAN_PREFIX = "mall_";

export function isMallPlanSlug(slug) {
  return String(slug || "").toLowerCase().startsWith(MALL_PLAN_PREFIX);
}

export const MALL_PLAN_SLUGS = /** @type {const} */ (["mall_basic", "mall_pro", "mall_enterprise"]);

export const MALL_PLAN_PRICING = {
  mall_basic: {
    slug: "mall_basic",
    name: { en: "Mall Basic", ar: "مول أساسي" },
    priceUsdAnnual: 948,
    priceIqdAnnual: 1_232_000,
    interval: "year",
  },
  mall_pro: {
    slug: "mall_pro",
    name: { en: "Mall Pro", ar: "مول احترافي" },
    priceUsdAnnual: 1_788,
    priceIqdAnnual: 2_325_000,
    interval: "year",
  },
  mall_enterprise: {
    slug: "mall_enterprise",
    name: { en: "Mall Enterprise", ar: "مول مؤسسات" },
    priceUsdAnnual: 3_588,
    priceIqdAnnual: 4_665_000,
    interval: "year",
  },
};

export const MALL_PLAN_LIMITS = {
  mall_basic: {
    maxRestaurants: 15,
    maxPromotions: 5,
    maxCategories: 10,
  },
  mall_pro: {
    maxRestaurants: 40,
    maxPromotions: 20,
    maxCategories: 30,
  },
  mall_enterprise: {
    maxRestaurants: 999,
    maxPromotions: 999,
    maxCategories: 999,
  },
};

export function mallPlanLabel(slug, isAr = false) {
  const s = String(slug || "mall_basic").toLowerCase();
  const tier = MALL_PLAN_SLUGS.includes(s) ? s : "mall_basic";
  return isAr ? MALL_PLAN_PRICING[tier].name.ar : MALL_PLAN_PRICING[tier].name.en;
}

export function planMetadataForApi() {
  return {
    trial_days: TRIAL_DAYS,
    plans: PLAN_SLUGS.map((slug) => ({
      slug,
      ...PLAN_PRICING[slug],
      limits: PLAN_LIMITS[slug],
      ai_quotas: AI_QUOTAS[slug],
      features: Object.fromEntries(
        Object.entries(FEATURE_PLANS).map(([feature, tiers]) => [feature, tiers.includes(slug)]),
      ),
    })),
  };
}
