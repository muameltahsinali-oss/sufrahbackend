/**
 * CDN base for R2 / Cloudflare assets (optional until cutover).
 * Set NEXT_PUBLIC_CDN_URL=https://cdn.tawlah.rest (no trailing slash).
 */
export function getCdnBase() {
  const raw = String(process.env.NEXT_PUBLIC_CDN_URL || "").trim();
  if (!raw) return "";
  return raw.replace(/\/+$/, "");
}

/** When true, legacy api.tawlah.rest/storage/... URLs are still resolved. */
export function isStorageLegacyFallbackEnabled() {
  const flag = String(process.env.STORAGE_LEGACY_FALLBACK ?? "true").trim().toLowerCase();
  return flag !== "false" && flag !== "0";
}
