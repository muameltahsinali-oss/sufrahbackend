/**
 * CDN base for optional R2 assets. Leave unset for direct api.tawlah.rest/storage only.
 * Set NEXT_PUBLIC_CDN_URL only when a real CDN domain exists (not required for Railway disk).
 */
export function getCdnBase() {
  const raw = String(process.env.NEXT_PUBLIC_CDN_URL || "").trim();
  if (!raw) return "";
  return raw.replace(/\/+$/, "");
}

export function isDirectApiStorage() {
  return !getCdnBase();
}

/** When true, legacy api.tawlah.rest/storage/... URLs are still resolved. */
export function isStorageLegacyFallbackEnabled() {
  const flag = String(process.env.STORAGE_LEGACY_FALLBACK ?? "true").trim().toLowerCase();
  return flag !== "false" && flag !== "0";
}
