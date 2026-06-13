/** In-process TTL cache for Ayan context (helps warm Vercel instances). */

const CACHE = new Map();
const DEFAULT_TTL_MS = 5 * 60 * 1000;

function cacheKey(userId, menuId, audience) {
  return `${userId}:${menuId ?? "none"}:${audience ?? "owner"}`;
}

/**
 * @param {string} key
 * @param {() => Promise<T>} loader
 * @param {number} [ttlMs]
 * @returns {Promise<T>}
 * @template T
 */
export async function withAyanContextCache(key, loader, ttlMs = DEFAULT_TTL_MS) {
  const now = Date.now();
  const hit = CACHE.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  const value = await loader();
  CACHE.set(key, { value, expiresAt: now + ttlMs });

  if (CACHE.size > 200) {
    for (const [k, v] of CACHE) {
      if (v.expiresAt <= now) CACHE.delete(k);
    }
  }

  return value;
}

export function ayanContextCacheKey(userId, menuId, audience) {
  return cacheKey(userId, menuId, audience);
}
