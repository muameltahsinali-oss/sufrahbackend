import { normalizePlanTier } from "./planTiers";
import { TRIAL_DAYS } from "./planContract";

/**
 * @typedef {Object} SubscriptionUser
 * @property {string} [plan]
 * @property {string} [subscription_status]
 * @property {boolean} [is_entitled]
 * @property {string|null} [trial_ends_at]
 * @property {number|null} [trial_days_left]
 * @property {Record<string, number>} [usage]
 * @property {Record<string, number>} [quotas]
 */

/**
 * @param {Partial<SubscriptionUser>|Record<string, unknown>|null|undefined} raw
 */
export function parseSubscriptionUser(raw) {
  const user = raw && typeof raw === "object" ? raw : {};
  const planRaw =
    typeof user.plan === "string"
      ? user.plan
      : user.plan?.slug ||
        user.plan_slug ||
        user.subscription?.plan?.slug ||
        user.active_subscription?.plan?.slug ||
        "starter";

  const subscription_status = String(
    user.subscription_status ||
      user.subscription?.status ||
      user.active_subscription?.status ||
      "active",
  ).toLowerCase();

  const trial_ends_at =
    user.trial_ends_at ||
    user.subscription?.trial_ends_at ||
    user.active_subscription?.trial_ends_at ||
    null;

  let trial_days_left = user.trial_days_left;
  if (trial_days_left == null && trial_ends_at) {
    const ms = new Date(trial_ends_at).getTime() - Date.now();
    trial_days_left = Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
  }

  const is_entitled =
    typeof user.is_entitled === "boolean"
      ? user.is_entitled
      : deriveEntitled(subscription_status, trial_ends_at);

  return {
    plan: normalizePlanTier(planRaw),
    subscription_status,
    is_entitled,
    trial_ends_at,
    trial_days_left: trial_days_left ?? null,
    usage: user.usage && typeof user.usage === "object" ? user.usage : {},
    quotas: user.quotas && typeof user.quotas === "object" ? user.quotas : {},
  };
}

function deriveEntitled(status, trialEndsAt) {
  if (status === "expired") return false;
  if (status === "canceled" || status === "past_due" || status === "paused") return false;
  if (status === "trialing") {
    if (!trialEndsAt) return true;
    return new Date(trialEndsAt).getTime() > Date.now();
  }
  return status === "active";
}

/**
 * @param {Partial<SubscriptionUser>|null|undefined} user
 */
export function isEntitled(user) {
  return parseSubscriptionUser(user).is_entitled;
}

/**
 * @param {Partial<SubscriptionUser>|null|undefined} user
 * @returns {'starter'|'growth'}
 */
export function effectivePlanSlug(user) {
  const parsed = parseSubscriptionUser(user);
  if (!parsed.is_entitled) return "starter";
  if (parsed.subscription_status === "trialing") return "starter";
  return parsed.plan;
}

/**
 * @param {Partial<SubscriptionUser>|null|undefined} user
 */
export function isTrialing(user) {
  const parsed = parseSubscriptionUser(user);
  return parsed.subscription_status === "trialing" && parsed.is_entitled;
}

/**
 * @param {Partial<SubscriptionUser>|null|undefined} user
 */
export function trialDaysLeft(user) {
  return parseSubscriptionUser(user).trial_days_left;
}

export { TRIAL_DAYS };
