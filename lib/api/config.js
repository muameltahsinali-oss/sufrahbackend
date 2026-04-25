/**
 * Normalized API origin.
 * Supports both legacy `/api` and explicit versioning like `/api/v2`.
 */
export function getApiBase() {
  const raw = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");
  const lower = raw.toLowerCase();
  if (/(\/api)(\/v\d+)?$/.test(lower)) return raw;
  return `${raw}/api`;
}

export function buildApiUrl(path) {
  const base = getApiBase();
  const p = String(path || "").startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}
