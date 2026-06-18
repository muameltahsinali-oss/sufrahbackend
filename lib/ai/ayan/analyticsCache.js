const TTL_MS = 45_000;
const cache = new Map();

export function analyticsCacheKey(ownerId, menuId, days = 30) {
  return `analytics_summary:${ownerId || "anon"}:${menuId}:${days}`;
}

export function getAnalyticsCache(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

export function setAnalyticsCache(key, data) {
  cache.set(key, { data, expires: Date.now() + TTL_MS });
}
