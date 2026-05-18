/** @typedef {{ allowed: boolean; remaining: number; retryAfterMs: number }} RateLimitResult */

const buckets = new Map();

const DEFAULT_WINDOW_MS = 60 * 60 * 1000;
const DEFAULT_USER_LIMIT = 12;
const DEFAULT_IP_LIMIT = 30;

function envInt(name, fallback) {
  const raw = Number(process.env[name]);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : fallback;
}

function prune(now) {
  if (buckets.size < 5000) return;
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key);
  }
}

/**
 * In-memory fixed-window rate limit (per server instance).
 * @param {{ key: string; limit: number; windowMs?: number }} input
 * @returns {RateLimitResult}
 */
export function checkRateLimit({ key, limit, windowMs = DEFAULT_WINDOW_MS }) {
  const now = Date.now();
  prune(now);
  const safeKey = String(key || "unknown").slice(0, 200);
  const entry = buckets.get(safeKey);

  if (!entry || entry.resetAt <= now) {
    buckets.set(safeKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterMs: 0 };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, retryAfterMs: Math.max(0, entry.resetAt - now) };
  }

  entry.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - entry.count), retryAfterMs: 0 };
}

export function getMenuPhotoRateLimits() {
  return {
    windowMs: envInt("MENU_PHOTO_RATE_WINDOW_MS", DEFAULT_WINDOW_MS),
    perUser: envInt("MENU_PHOTO_RATE_LIMIT_PER_USER", DEFAULT_USER_LIMIT),
    perIp: envInt("MENU_PHOTO_RATE_LIMIT_PER_IP", DEFAULT_IP_LIMIT),
  };
}

/**
 * @param {Request} request
 */
export function getRequestClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

/**
 * @param {RateLimitResult} result
 */
export function rateLimitResponseHeaders(result, limit) {
  return {
    "X-RateLimit-Remaining": String(Math.max(0, result.remaining)),
    "X-RateLimit-Limit": String(limit),
    ...(result.retryAfterMs > 0 ? { "Retry-After": String(Math.ceil(result.retryAfterMs / 1000)) } : {}),
  };
}
