/**
 * Client-side entitlements stub for SaaS gating.
 * Replace with API-backed plan + usage when backend exposes `/me/subscription`.
 */

export const PLANS = {
  free: "free",
  pro: "pro",
  premium: "premium",
};

/** Example limits — tune when billing exists */
export const PLAN_LIMITS = {
  [PLANS.free]: { maxMenus: 1, analytics: false, advancedEditor: true },
  [PLANS.pro]: { maxMenus: 5, analytics: true, advancedEditor: true },
  [PLANS.premium]: { maxMenus: 999, analytics: true, advancedEditor: true },
};

const STORAGE_KEY = "safrah_plan_stub_v1";

export function getStoredPlan() {
  if (typeof window === "undefined") return PLANS.free;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const p = String(raw || "").toLowerCase();
    if (p === PLANS.pro || p === PLANS.premium) return p;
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
