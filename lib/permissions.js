/**
 * SaaS plan permissions & usage limits.
 * Plans: starter | growth — enforced in UI; API mirrors via SubscriptionService.
 */

import { FEATURE_PLANS, PLAN_LIMITS as CONTRACT_LIMITS } from "./saas/planContract";
import { normalizePlanTier } from "./saas/planTiers";
import {
  effectivePlanSlug,
  isEntitled,
  isTrialing,
  parseSubscriptionUser,
  trialDaysLeft,
} from "./saas/subscriptionState";
import { TEMPLATE_REGISTRY_META, templatesAllowedForPlan } from "../templates/registryMeta";

export const PLANS = /** @type {const} */ (["starter", "growth"]);

/** @typedef {'active' | 'trialing' | 'past_due' | 'canceled' | 'paused' | 'expired'} SubscriptionStatus */

/**
 * @typedef {import('./saas/subscriptionState').SubscriptionUser} SaasUser
 */

function templateIdsFor(plan) {
  const ids = templatesAllowedForPlan(plan).map((e) => e.id);
  const aliases = [];
  for (const e of TEMPLATE_REGISTRY_META) {
    if (!ids.includes(e.id)) continue;
    if (Array.isArray(e.aliases)) aliases.push(...e.aliases.map((a) => String(a).toLowerCase()));
  }
  return Array.from(new Set([...ids, ...aliases]));
}

export const PLAN_LIMITS = {
  starter: {
    maxMenus: CONTRACT_LIMITS.starter.maxMenus,
    maxItems: CONTRACT_LIMITS.starter.maxItems,
    templates: templateIdsFor("starter"),
  },
  growth: {
    maxMenus: CONTRACT_LIMITS.growth.maxMenus,
    maxItems: CONTRACT_LIMITS.growth.maxItems,
    templates: templateIdsFor("growth"),
  },
};

export {
  isEntitled,
  isTrialing,
  trialDaysLeft,
  effectivePlanSlug,
  parseSubscriptionUser,
};

/**
 * @param {Partial<SaasUser>|null|undefined} user
 */
export function normalizeUser(user) {
  const parsed = parseSubscriptionUser(user);
  return {
    plan: parsed.plan,
    subscription_status: parsed.subscription_status,
    is_entitled: parsed.is_entitled,
    trial_ends_at: parsed.trial_ends_at,
    trial_days_left: parsed.trial_days_left,
    usage: parsed.usage,
    quotas: parsed.quotas,
  };
}

/**
 * @param {Partial<SaasUser>|null|undefined} user
 */
export function isSubscriptionActive(user) {
  return isEntitled(user);
}

/**
 * Effective plan slug for feature gating.
 * @param {Partial<SaasUser>|null|undefined} user
 * @returns {'starter'|'growth'}
 */
export function effectivePlan(user) {
  return effectivePlanSlug(user);
}

/**
 * @param {Partial<SaasUser>|null|undefined} user
 * @param {keyof typeof FEATURE_PLANS} feature
 */
export function canAccessFeature(user, feature) {
  if (!isEntitled(user)) {
    return { allowed: false, reason: "subscription_expired" };
  }

  const keys = FEATURE_PLANS[feature];
  if (!keys) return { allowed: false, reason: "unknown_feature" };

  const plan = effectivePlan(user);
  const allowed = keys.includes(plan);
  return allowed
    ? { allowed: true }
    : { allowed: false, reason: "plan_required", requiredPlans: keys };
}

export function isTemplateAllowed(user, templateId) {
  if (!isEntitled(user)) return false;

  const id = String(templateId || "").toLowerCase();
  const limits = PLAN_LIMITS[effectivePlan(user)];
  if (limits.templates.includes(id)) return true;
  for (const entry of TEMPLATE_REGISTRY_META) {
    const aliases = Array.isArray(entry.aliases) ? entry.aliases.map((a) => String(a).toLowerCase()) : [];
    if (entry.id === id || aliases.includes(id)) {
      return limits.templates.includes(entry.id);
    }
  }
  return false;
}

export function canCreateMenu(user, menuCount) {
  if (!isEntitled(user)) {
    return { allowed: false, reason: "subscription_expired" };
  }
  const n = Math.max(0, Number(menuCount) || 0);
  const max = PLAN_LIMITS[effectivePlan(user)].maxMenus;
  if (n >= max) return { allowed: false, reason: "menu_limit", max, current: n };
  return { allowed: true, max, current: n };
}

export function canAddItem(user, itemCount) {
  if (!isEntitled(user)) {
    return { allowed: false, reason: "subscription_expired" };
  }
  const n = Math.max(0, Number(itemCount) || 0);
  const max = PLAN_LIMITS[effectivePlan(user)].maxItems;
  if (n >= max) return { allowed: false, reason: "item_limit", max, current: n };
  return { allowed: true, max, current: n };
}

export function planLabel(plan) {
  const tier = normalizePlanTier(plan);
  if (tier === "growth") return "Growth";
  return "Starter";
}

/** Build subscription patch from /auth/me user for Zustand store. */
export function subscriptionPatchFromApiUser(apiUser) {
  if (!apiUser || typeof apiUser !== "object") return null;
  const parsed = parseSubscriptionUser(apiUser);
  return {
    plan: parsed.plan,
    subscription_status: parsed.subscription_status,
    is_entitled: parsed.is_entitled,
    trial_ends_at: parsed.trial_ends_at,
    trial_days_left: parsed.trial_days_left,
    usage: parsed.usage,
    quotas: parsed.quotas,
  };
}
