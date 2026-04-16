/**
 * Normalized API origin (includes trailing /api when needed).
 * Single source of truth for NEXT_PUBLIC_API_BASE_URL.
 */
export function getApiBase() {
  const raw = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");
  if (raw.toLowerCase().endsWith("/api")) return raw;
  return `${raw}/api`;
}

export function buildApiUrl(path) {
  const base = getApiBase();
  const p = String(path || "").startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}
