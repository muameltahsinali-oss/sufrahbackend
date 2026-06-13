/**
 * Canonical restaurant plan contract (Starter / Growth).
 * Mirror metadata in backend config/plans.php for API enforcement.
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
    priceIqdAnnual: 390_000,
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
    ayan: 50,
    photo_import: 3,
    voice_import: 3,
    ai_insight: 2,
  },
  growth: {
    ayan: 150,
    photo_import: 10,
    voice_import: 10,
    ai_insight: 8,
  },
};

export const FEATURE_PLANS = {
  analytics: ["growth"],
  advanced_editor: ["growth"],
  multiple_menus: ["growth"],
  all_templates: ["growth"],
};

/** @type {Record<string, keyof typeof PLAN_LIMITS>} */
export const MALL_PLAN_PREFIX = "mall_";

export function isMallPlanSlug(slug) {
  return String(slug || "").toLowerCase().startsWith(MALL_PLAN_PREFIX);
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
