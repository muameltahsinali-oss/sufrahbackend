/**
 * Canonical SaaS tiers: free | pro only.
 * Legacy DB slugs (growth, premium, starter, …) map here for gating + admin/rep UIs.
 */

export const CANONICAL_PLANS = /** @type {const} */ (["free", "pro"]);

/** Slugs treated as the free tier (includes marketing alias "starter"). */
export const FREE_PLAN_SLUGS = ["free", "starter", "basic", "trial"];

/** Slugs treated as the paid Pro tier. */
export const PRO_PLAN_SLUGS = ["pro", "premium", "growth", "plus", "business", "professional"];

/**
 * @param {string|null|undefined} slug
 * @returns {'free'|'pro'}
 */
export function normalizePlanTier(slug) {
  const s = String(slug || "")
    .trim()
    .toLowerCase();
  if (!s || FREE_PLAN_SLUGS.includes(s)) return "free";
  if (PRO_PLAN_SLUGS.includes(s)) return "pro";
  // Unknown slug on an active paid row → Pro (safer than locking templates).
  return "pro";
}

/**
 * @param {string|null|undefined} slug
 */
export function isFreePlanSlug(slug) {
  return normalizePlanTier(slug) === "free";
}

/**
 * @param {string|null|undefined} slug
 */
export function isProPlanSlug(slug) {
  return normalizePlanTier(slug) === "pro";
}

/**
 * Plans reps/admins may assign (one row per canonical tier when possible).
 * @param {Array<Record<string, unknown>>} plans
 */
export function filterAssignablePlans(plans) {
  if (!Array.isArray(plans)) return [];

  const active = plans.filter((p) => p?.is_active !== false);
  const source = active.length ? active : plans;

  const byTier = { free: null, pro: null };
  for (const p of source) {
    const tier = normalizePlanTier(p.slug ?? p.code);
    const existing = byTier[tier];
    if (!existing) {
      byTier[tier] = p;
      continue;
    }
    const slug = String(p.slug ?? "").toLowerCase();
    if (tier === "pro" && slug === "pro") byTier.pro = p;
    if (tier === "free" && slug === "free") byTier.free = p;
  }

  return [byTier.free, byTier.pro].filter(Boolean);
}

/**
 * @param {Array<Record<string, unknown>>} plans
 * @param {'free'|'pro'} tier
 * @returns {string}
 */
export function findPlanIdForTier(plans, tier) {
  const list = filterAssignablePlans(plans);
  const match = list.find((p) => normalizePlanTier(p.slug ?? p.code) === tier);
  return match?.id != null ? String(match.id) : "";
}

/**
 * Display label for a DB plan row (always Free or Pro for owners).
 * @param {Record<string, unknown>|null|undefined} plan
 * @param {boolean} [isAr]
 */
export function assignablePlanLabel(plan, isAr = false) {
  const tier = normalizePlanTier(plan?.slug);
  if (tier === "pro") return "Pro";
  return isAr ? "مجاني" : "Free";
}
