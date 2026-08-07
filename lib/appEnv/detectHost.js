/**
 * Server-safe host detection for restaurant app surface.
 * (No window / Capacitor — used by middleware.)
 */

import { RESTAURANT_APP_HOSTS } from "./constants";

export function isRestaurantAppHost(hostname) {
  const host = String(hostname || "")
    .toLowerCase()
    .split(":")[0]
    .trim();
  if (!host) return false;
  if (RESTAURANT_APP_HOSTS.includes(host)) return true;
  return host.startsWith("app.");
}
