import { AI_QUOTAS } from "./planContract";
import { effectivePlanSlug, isEntitled, parseSubscriptionUser } from "./subscriptionState";

/**
 * @param {import('./subscriptionState').SubscriptionUser|null|undefined} user
 * @param {keyof typeof AI_QUOTAS.starter} metric
 */
export function quotaForMetric(user, metric) {
  const plan = effectivePlanSlug(user);
  return AI_QUOTAS[plan]?.[metric] ?? 0;
}

/**
 * @param {import('./subscriptionState').SubscriptionUser|null|undefined} user
 * @param {keyof typeof AI_QUOTAS.starter} metric
 */
export function usageForMetric(user, metric) {
  const parsed = parseSubscriptionUser(user);
  return Number(parsed.usage?.[metric] ?? 0);
}

/**
 * @param {import('./subscriptionState').SubscriptionUser|null|undefined} user
 * @param {keyof typeof AI_QUOTAS.starter} metric
 */
export function canConsumeAiQuota(user, metric) {
  if (!isEntitled(user)) {
    return { allowed: false, reason: "subscription_expired", limit: 0, used: 0 };
  }
  const limit = quotaForMetric(user, metric);
  const used = usageForMetric(user, metric);
  if (used >= limit) {
    return { allowed: false, reason: "quota_exceeded", limit, used };
  }
  return { allowed: true, limit, used, remaining: limit - used };
}

export { AI_QUOTAS };
