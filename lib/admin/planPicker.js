/**
 * Admin / rep helpers: pick canonical Free or Pro plan ids for <select> UIs.
 */
import {
  filterAssignablePlans,
  findPlanIdForTier,
  normalizePlanTier,
} from "../saas/planTiers";

export { filterAssignablePlans, findPlanIdForTier, normalizePlanTier };

/**
 * @param {Array<Record<string, unknown>>} plans
 * @returns {string} Backend plan id as string, or "" if none.
 */
export function pickPreferredPaidPlanId(plans) {
  return findPlanIdForTier(plans, "pro");
}

/**
 * @param {Array<Record<string, unknown>>} plans
 * @returns {string}
 */
export function pickFreePlanId(plans) {
  return findPlanIdForTier(plans, "free");
}
