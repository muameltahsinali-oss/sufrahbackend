/**
 * True when the pathname is a public guest menu / mall experience.
 * Used to avoid global auth logout on stale Bearer tokens during guest browsing.
 */

const RESERVED_TOP_LEVEL = new Set([
  "auth",
  "dashboard",
  "admin",
  "sales",
  "rep",
  "mall-dashboard",
  "tenant-dashboard",
  "contact-us",
  "pricing",
  "api",
  "terms",
  "privacy",
  "cookies",
  "acceptable-use",
  "data-processing",
]);

export function isGuestMenuRoute(pathname) {
  const path = String(pathname || "")
    .split("?")[0]
    .replace(/\/+$/, "") || "/";

  if (path === "/") return false;

  const segments = path.split("/").filter(Boolean);
  if (!segments.length) return false;

  const [first, second] = segments;

  if (first === "mall" && second) return true;

  if (segments.length === 1 && !RESERVED_TOP_LEVEL.has(first)) return true;

  return false;
}
