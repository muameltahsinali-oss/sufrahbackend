/**
 * Canonical restaurant SaaS tiers: starter | growth.
 * Legacy slugs (free, pro, premium, …) map here for gating + admin/rep UIs.
 */

import { isMallPlanSlug, MALL_PLAN_SLUGS, PLAN_SLUGS } from "./planContract";

export const CANONICAL_PLANS = PLAN_SLUGS;

/** Slugs treated as Starter tier. */
export const STARTER_PLAN_SLUGS = ["starter", "free", "basic", "trial"];

/** Slugs treated as Growth tier. */
export const GROWTH_PLAN_SLUGS = ["growth", "pro", "premium", "plus", "business", "professional"];

/** @deprecated use STARTER_PLAN_SLUGS */
export const FREE_PLAN_SLUGS = STARTER_PLAN_SLUGS;

/** @deprecated use GROWTH_PLAN_SLUGS */
export const PRO_PLAN_SLUGS = GROWTH_PLAN_SLUGS;

/**
 * @param {string|null|undefined} slug
 * @returns {'starter'|'growth'}
 */
export function normalizePlanTier(slug) {
  const s = String(slug || "")
    .trim()
    .toLowerCase();
  if (isMallPlanSlug(s)) return "starter";
  if (!s || STARTER_PLAN_SLUGS.includes(s)) return "starter";
  if (GROWTH_PLAN_SLUGS.includes(s)) return "growth";
  return "growth";
}

export function isStarterPlanSlug(slug) {
  return normalizePlanTier(slug) === "starter";
}

export function isGrowthPlanSlug(slug) {
  return normalizePlanTier(slug) === "growth";
}

/** @deprecated */
export function isFreePlanSlug(slug) {
  return isStarterPlanSlug(slug);
}

/** @deprecated */
export function isProPlanSlug(slug) {
  return isGrowthPlanSlug(slug);
}

/**
 * Restaurant owner plans only (excludes mall_* slugs).
 * @param {Array<Record<string, unknown>>} plans
 */
export function filterAssignablePlans(plans) {
  if (!Array.isArray(plans)) return [];

  const active = plans.filter((p) => p?.is_active !== false);
  const source = active.length ? active : plans;
  const restaurantPlans = source.filter((p) => !isMallPlanSlug(String(p.slug ?? p.code ?? "")));

  const byTier = { starter: null, growth: null };
  for (const p of restaurantPlans) {
    const tier = normalizePlanTier(p.slug ?? p.code);
    const existing = byTier[tier];
    if (!existing) {
      byTier[tier] = p;
      continue;
    }
    const slug = String(p.slug ?? "").toLowerCase();
    if (tier === "growth" && slug === "growth") byTier.growth = p;
    if (tier === "starter" && slug === "starter") byTier.starter = p;
  }

  return [byTier.starter, byTier.growth].filter(Boolean);
}

/**
 * Mall owner plans only (mall_* slugs), ordered basic → pro → enterprise.
 * @param {Array<Record<string, unknown>>} plans
 */
export function filterMallPlans(plans) {
  if (!Array.isArray(plans)) return [];

  const active = plans.filter((p) => p?.is_active !== false);
  const source = active.length ? active : plans;
  const mallPlans = source.filter((p) => isMallPlanSlug(String(p.slug ?? p.code ?? "")));

  const bySlug = {};
  for (const p of mallPlans) {
    const slug = String(p.slug ?? p.code ?? "").toLowerCase();
    if (!bySlug[slug]) bySlug[slug] = p;
  }

  return MALL_PLAN_SLUGS.map((slug) => bySlug[slug]).filter(Boolean);
}

/**
 * @param {Partial<import('./subscriptionState').SubscriptionUser>|Record<string, unknown>|null|undefined} user
 * @returns {'mall_basic'|'mall_pro'|'mall_enterprise'}
 */
export function effectiveMallPlanSlug(user) {
  const raw =
    typeof user?.plan === "string"
      ? user.plan
      : user?.plan?.slug ||
        user?.plan_slug ||
        user?.subscription?.plan?.slug ||
        user?.active_subscription?.plan?.slug ||
        "mall_basic";
  const s = String(raw || "").toLowerCase();
  if (s === "mall_enterprise" || s.includes("enterprise")) return "mall_enterprise";
  if (s === "mall_pro" || (s.includes("pro") && isMallPlanSlug(s))) return "mall_pro";
  if (isMallPlanSlug(s)) return /** @type {'mall_basic'|'mall_pro'|'mall_enterprise'} */ (s);
  return "mall_basic";
}

/**
 * @param {Array<Record<string, unknown>>} plans
 * @param {'starter'|'growth'} tier
 * @returns {string}
 */
export function findPlanIdForTier(plans, tier) {
  const list = filterAssignablePlans(plans);
  const match = list.find((p) => normalizePlanTier(p.slug ?? p.code) === tier);
  return match?.id != null ? String(match.id) : "";
}

/**
 * @param {Record<string, unknown>|null|undefined} plan
 * @param {boolean} [isAr]
 */
export function assignablePlanLabel(plan, isAr = false) {
  const tier = normalizePlanTier(plan?.slug);
  if (tier === "growth") return "Growth";
  return isAr ? "Starter" : "Starter";
}
