/**
 * Unified app environment for web / native / future PWA.
 * All restaurant-app UI should read from here — never call Capacitor APIs directly in pages.
 */

export const APP_ENV = Object.freeze({
  WEB: "web",
  NATIVE_ANDROID: "native-android",
  NATIVE_IOS: "native-ios",
  PWA: "pwa",
});

/** Hostnames that force restaurant-app surface (production + local aliases). */
export const RESTAURANT_APP_HOSTS = Object.freeze([
  "app.tawlah.rest",
  "dashboard.tawlah.rest",
  "app.localhost",
  "app.127.0.0.1",
]);

export const RESTAURANT_APP_ROLES = Object.freeze(["owner", "cashier"]);

export const RESTAURANT_APP_BASE_PATH = "/app";
