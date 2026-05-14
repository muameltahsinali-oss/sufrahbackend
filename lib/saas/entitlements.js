/**
 * Client-side entitlements stub for SaaS gating.
 * Mirrors canonical limits from lib/permissions to avoid drift.
 */

import { PLAN_LIMITS as CANONICAL_PLAN_LIMITS } from "../permissions";

export const PLANS = { free: "free", pro: "pro" };
export const PLAN_LIMITS = {
  [PLANS.free]: {
    ...CANONICAL_PLAN_LIMITS.free,
    analytics: false,
    advancedEditor: false,
  },
  [PLANS.pro]: {
    ...CANONICAL_PLAN_LIMITS.pro,
    analytics: true,
    advancedEditor: true,
  },
};

const STORAGE_KEY = "safrah_plan_stub_v1";

export function getStoredPlan() {
  if (typeof window === "undefined") return PLANS.free;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const p = String(raw || "").toLowerCase();
    if (p === "premium") return PLANS.pro;
    if (p === PLANS.pro) return p;
  } catch {
    // ignore
  }
  return PLANS.free;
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
  return PLAN_LIMITS[plan] || PLAN_LIMITS[PLANS.free];
}

export function canUseAnalytics(plan = getStoredPlan()) {
  return Boolean(getLimits(plan).analytics);
}
