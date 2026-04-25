/**
 * SaaS plan permissions & usage limits (frontend-first; mirror in API later).
 * Plans: free | pro | premium
 */

export const PLANS = /** @type {const} */ (["free", "pro", "premium"]);

/** @typedef {'active' | 'trialing' | 'past_due' | 'canceled' | 'paused'} SubscriptionStatus */

/**
 * @typedef {Object} SaasUser
 * @property {'free'|'pro'|'premium'} [plan]
 * @property {SubscriptionStatus|string} [subscription_status]
 */

export const PLAN_LIMITS = {
  free: {
    maxMenus: 1,
    maxItems: 40,
    /** Templates available in create wizard / editor */
    templates: ["minimal", "modern", "luxury"],
  },
  pro: {
    maxMenus: 25,
    maxItems: 2000,
    /** Includes create-wizard id `classic` (alias to a full theme) */
    templates: ["minimal", "modern", "luxury", "classic", "street-food", "coffee", "coffee-premium", "space"],
  },
  premium: {
    maxMenus: 999,
    maxItems: 50000,
    templates: ["minimal", "modern", "luxury", "classic", "street-food", "coffee", "coffee-premium", "space"],
  },
};

/** Feature id → which plans may use it */
const FEATURE_PLANS = {
  /** Insights dashboard */
  analytics: ["premium"],
  /** Visual editor advanced mode (sections, DnD, inspector) */
  advanced_editor: ["premium"],
  /** More than one menu */
  multiple_menus: ["pro", "premium"],
  /** Luxury + full template set in builder */
  all_templates: ["pro", "premium"],
};

/**
 * Normalize partial user (e.g. from API) to { plan, subscription_status }.
 * @param {Partial<SaasUser>|null|undefined} user
 * @returns {{ plan: 'free'|'pro'|'premium', subscription_status: string }}
 */
export function normalizeUser(user) {
  const planRaw = String(user?.plan || "free").toLowerCase();
  const plan = PLANS.includes(planRaw) ? planRaw : "free";
  const subscription_status = String(user?.subscription_status || "active").toLowerCase();
  return { plan, subscription_status };
}

/**
 * Whether subscription is in good standing for paid entitlements.
 * @param {Partial<SaasUser>|null|undefined} user
 */
export function isSubscriptionActive(user) {
  const { subscription_status } = normalizeUser(user);
  return ["active", "trialing"].includes(subscription_status);
}

/**
 * Effective plan for gating: canceled / past_due falls back to free limits for safety.
 * @param {Partial<SaasUser>|null|undefined} user
 */
export function effectivePlan(user) {
  const { plan, subscription_status } = normalizeUser(user);
  if (!isSubscriptionActive({ subscription_status })) return "free";
  return plan;
}

/**
 * @param {Partial<SaasUser>|null|undefined} user
 * @param {keyof typeof FEATURE_PLANS} feature
 * @returns {{ allowed: boolean, reason?: string }}
 */
export function canAccessFeature(user, feature) {
  const keys = FEATURE_PLANS[feature];
  if (!keys) return { allowed: false, reason: "unknown_feature" };

  const plan = effectivePlan(user);
  const allowed = keys.includes(plan);
  return allowed
    ? { allowed: true }
    : { allowed: false, reason: "plan_required", requiredPlans: keys };
}

/**
 * Template id allowed for current plan (create wizard + editor).
 */
export function isTemplateAllowed(user, templateId) {
  const id = String(templateId || "").toLowerCase();
  const limits = PLAN_LIMITS[effectivePlan(user)];
  return limits.templates.includes(id);
}

/**
 * @param {Partial<SaasUser>|null|undefined} user
 * @param {number} menuCount — current number of menus
 */
export function canCreateMenu(user, menuCount) {
  const n = Math.max(0, Number(menuCount) || 0);
  const max = PLAN_LIMITS[effectivePlan(user)].maxMenus;
  if (n >= max) return { allowed: false, reason: "menu_limit", max, current: n };
  return { allowed: true, max, current: n };
}

/**
 * @param {Partial<SaasUser>|null|undefined} user
 * @param {number} itemCount — current items across active menu (or total, depending on caller)
 */
export function canAddItem(user, itemCount) {
  const n = Math.max(0, Number(itemCount) || 0);
  const max = PLAN_LIMITS[effectivePlan(user)].maxItems;
  if (n >= max) return { allowed: false, reason: "item_limit", max, current: n };
  return { allowed: true, max, current: n };
}

/**
 * Human-readable plan label for UI.
 */
export function planLabel(plan) {
  const p = String(plan || "free").toLowerCase();
  if (p === "pro") return "Pro";
  if (p === "premium") return "Premium";
  return "Free";
}
