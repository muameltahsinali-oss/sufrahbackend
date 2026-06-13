/**
 * Admin / rep helpers: pick Starter or Growth plan ids for <select> UIs.
 */
import {
  filterAssignablePlans,
  findPlanIdForTier,
  normalizePlanTier,
} from "../saas/planTiers";

export { filterAssignablePlans, findPlanIdForTier, normalizePlanTier };

/**
 * @param {Array<Record<string, unknown>>} plans
 * @returns {string}
 */
export function pickPreferredGrowthPlanId(plans) {
  return findPlanIdForTier(plans, "growth");
}

/** @deprecated */
export function pickPreferredPaidPlanId(plans) {
  return pickPreferredGrowthPlanId(plans);
}

/**
 * @param {Array<Record<string, unknown>>} plans
 * @returns {string}
 */
export function pickStarterPlanId(plans) {
  return findPlanIdForTier(plans, "starter");
}

/** @deprecated */
export function pickFreePlanId(plans) {
  return pickStarterPlanId(plans);
}
