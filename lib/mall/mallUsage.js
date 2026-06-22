import { MALL_PLAN_LIMITS } from "../saas/planContract";

/**
 * @param {{ usage?: object, limits?: object, plan_slug?: string, warnings?: object } | null | undefined} payload
 */
export function normalizeMallUsage(payload) {
  const planSlug = String(payload?.plan_slug || "mall_basic").toLowerCase();
  const fallback = MALL_PLAN_LIMITS[planSlug] || MALL_PLAN_LIMITS.mall_basic;
  const limits = {
    maxRestaurants: Number(payload?.limits?.max_restaurants ?? fallback.maxRestaurants),
    maxPromotions: Number(payload?.limits?.max_promotions ?? fallback.maxPromotions),
  };
  const usage = {
    restaurants: Number(payload?.usage?.restaurants ?? 0),
    promotions: Number(payload?.usage?.promotions ?? 0),
  };

  const pct = (used, max) => (max >= 999 ? 0 : Math.min(100, Math.round((used / Math.max(max, 1)) * 100)));

  return {
    planSlug,
    limits,
    usage,
    warnings: payload?.warnings || {},
    restaurantsPct: pct(usage.restaurants, limits.maxRestaurants),
    promotionsPct: pct(usage.promotions, limits.maxPromotions),
    restaurantsAtLimit: usage.restaurants >= limits.maxRestaurants && limits.maxRestaurants < 999,
    promotionsAtLimit: usage.promotions >= limits.maxPromotions && limits.maxPromotions < 999,
    restaurantsNearLimit: usage.restaurants >= Math.floor(limits.maxRestaurants * 0.8) && limits.maxRestaurants < 999,
    promotionsNearLimit: usage.promotions >= Math.floor(limits.maxPromotions * 0.8) && limits.maxPromotions < 999,
  };
}
