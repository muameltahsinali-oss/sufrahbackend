/**
 * Client-side entitlements stub for SaaS gating.
 * Mirrors canonical limits from lib/permissions.
 */

import { PLAN_LIMITS as CANONICAL_PLAN_LIMITS } from "../permissions";
import { normalizePlanTier } from "./planTiers";

export const PLANS = { starter: "starter", growth: "growth" };
export const PLAN_LIMITS = {
  [PLANS.starter]: {
    ...CANONICAL_PLAN_LIMITS.starter,
    analytics: false,
    advancedEditor: false,
  },
  [PLANS.growth]: {
    ...CANONICAL_PLAN_LIMITS.growth,
    analytics: true,
    advancedEditor: true,
  },
};

const STORAGE_KEY = "safrah_plan_stub_v1";

export function getStoredPlan() {
  if (typeof window === "undefined") return PLANS.starter;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const p = normalizePlanTier(raw);
    if (p === PLANS.growth) return p;
  } catch {
    // ignore
  }
  return PLANS.starter;
}

/** For dev / demos only */
export function setStoredPlan(plan) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, plan);
  } catch {
    // ignore
  }
}

export function getLimits(plan = getStoredPlan()) {
  return PLAN_LIMITS[plan] || PLAN_LIMITS[PLANS.starter];
}

export function canUseAnalytics(plan = getStoredPlan()) {
  return Boolean(getLimits(plan).analytics);
}
