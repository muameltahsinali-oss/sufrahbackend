/**
 * Normalized API origin.
 * Supports both legacy `/api` and explicit versioning like `/api/v2`.
 */
export function getApiBase() {
  let raw = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
  if (!raw && typeof window !== "undefined") {
    const host = window.location.hostname.toLowerCase();
    if (host === "tawlah.rest" || host.endsWith(".tawlah.rest")) {
      raw = "https://api.tawlah.rest/api";
    }
  }
  if (!raw) {
    raw = "http://127.0.0.1:8000/api";
  }
  const lower = raw.toLowerCase();
  if (/(\/api)(\/v\d+)?$/.test(lower)) return raw;
  return `${raw}/api`;
}

export function buildApiUrl(path) {
  const base = getApiBase();
  const p = String(path || "").startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}
