"use client";

import { APP_ENV, RESTAURANT_APP_HOSTS } from "./constants";

function readCapacitorPlatform() {
  if (typeof window === "undefined") return null;
  try {
    const cap = window.Capacitor;
    if (!cap || typeof cap.isNativePlatform !== "function") return null;
    if (!cap.isNativePlatform()) return null;
    const getPlatform = cap.getPlatform?.bind(cap);
    const platform = typeof getPlatform === "function" ? String(getPlatform() || "").toLowerCase() : "";
    if (platform === "ios") return APP_ENV.NATIVE_IOS;
    if (platform === "android") return APP_ENV.NATIVE_ANDROID;
    return APP_ENV.NATIVE_ANDROID;
  } catch {
    return null;
  }
}

function isStandalonePwa() {
  if (typeof window === "undefined") return false;
  try {
    if (window.matchMedia?.("(display-mode: standalone)")?.matches) return true;
    if (window.navigator?.standalone === true) return true;
  } catch {
    /* ignore */
  }
  return false;
}

export function isRestaurantAppHost(hostname) {
  const host = String(hostname || "")
    .toLowerCase()
    .split(":")[0]
    .trim();
  if (!host) return false;
  if (RESTAURANT_APP_HOSTS.includes(host)) return true;
  return host.startsWith("app.");
}

/**
 * Resolve environment once on the client. Safe to call during SSR (returns web).
 * @param {{ hostname?: string, forceAppSurface?: boolean }} [opts]
 */
export function detectAppEnvironment(opts = {}) {
  const hostname =
    opts.hostname ??
    (typeof window !== "undefined" ? window.location.hostname : "");

  const native = readCapacitorPlatform();
  if (native) {
    return {
      env: native,
      isNative: true,
      isRestaurantAppSurface: true,
      platform: native === APP_ENV.NATIVE_IOS ? "ios" : "android",
    };
  }

  if (isStandalonePwa()) {
    return {
      env: APP_ENV.PWA,
      isNative: false,
      isRestaurantAppSurface: true,
      platform: "pwa",
    };
  }

  const onAppHost = isRestaurantAppHost(hostname) || Boolean(opts.forceAppSurface);
  return {
    env: APP_ENV.WEB,
    isNative: false,
    isRestaurantAppSurface: onAppHost,
    platform: "web",
  };
}
