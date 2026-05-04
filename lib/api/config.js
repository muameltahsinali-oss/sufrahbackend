/**
 * Normalized API origin.
 * Supports both legacy `/api` and explicit versioning like `/api/v2`.
 *
 * Production: set `NEXT_PUBLIC_API_BASE_URL` on your frontend host to the Laravel
 * `/api` base (same host you SSH into for `php artisan`). Example:
 * `https://api.yourdomain.com/api` or `https://yourdomain.com/api`
 */

function normalizeApiBase(raw) {
  const trimmed = String(raw || "").trim().replace(/\/+$/, "");
  const lower = trimmed.toLowerCase();
  if (/(\/api)(\/v\d+)?$/.test(lower)) return trimmed;
  return `${trimmed}/api`;
}

export function getApiBase() {
  const fromEnv = (process.env.NEXT_PUBLIC_API_BASE_URL || "").trim().replace(/\/+$/, "");
  if (fromEnv) {
    return normalizeApiBase(fromEnv);
  }

  if (typeof window !== "undefined") {
    const host = window.location.hostname.toLowerCase();
    if (host === "tawlah.rest" || host.endsWith(".tawlah.rest")) {
      return normalizeApiBase("https://api.tawlah.rest/api");
    }
    if (host === "localhost" || host === "127.0.0.1") {
      return normalizeApiBase("http://127.0.0.1:8000/api");
    }
    // Deployed UI without env: never use localhost from the user's browser.
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[Safrah] NEXT_PUBLIC_API_BASE_URL is not set. Point it to your Laravel API base (e.g. https://api.yourdomain.com/api) and redeploy the frontend.",
      );
    }
    // Same-domain setups (reverse proxy /api → Laravel). For split stacks you must set NEXT_PUBLIC_API_BASE_URL.
    return normalizeApiBase(`${window.location.origin}/api`);
  }

  return normalizeApiBase("http://127.0.0.1:8000/api");
}

export function buildApiUrl(path) {
  const base = getApiBase();
  const p = String(path || "").startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}
