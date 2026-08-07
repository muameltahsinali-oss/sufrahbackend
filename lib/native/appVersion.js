"use client";

/**
 * Client-side app / build metadata for device registration and min-version checks.
 * Native values are filled by Capacitor App plugin when available; web uses NEXT_PUBLIC_*.
 */

export function getClientAppMeta() {
  const webVersion = process.env.NEXT_PUBLIC_APP_VERSION || process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || "web";
  const webBuild = process.env.NEXT_PUBLIC_APP_BUILD || process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || "0";

  const meta = {
    appVersion: String(webVersion).slice(0, 64),
    buildNumber: String(webBuild).slice(0, 64),
    platform: "web",
    osVersion: typeof navigator !== "undefined" ? String(navigator.userAgent || "").slice(0, 180) : "",
    deviceName: "",
    userAgent: typeof navigator !== "undefined" ? String(navigator.userAgent || "").slice(0, 240) : "",
  };

  if (typeof window === "undefined") return meta;

  try {
    const cap = window.Capacitor;
    if (cap?.isNativePlatform?.()) {
      const platform = String(cap.getPlatform?.() || "android").toLowerCase();
      meta.platform = platform === "ios" ? "ios" : "android";
    }
  } catch {
    /* ignore */
  }

  return meta;
}

/**
 * Enrich meta with Capacitor App.getInfo() when the plugin is loaded.
 * @returns {Promise<ReturnType<typeof getClientAppMeta>>}
 */
export async function resolveNativeAppMeta() {
  const base = getClientAppMeta();
  if (typeof window === "undefined") return base;

  try {
    const mod = await import("@capacitor/app").catch(() => null);
    const App = mod?.App;
    if (!App?.getInfo) return base;
    const info = await App.getInfo();
    return {
      ...base,
      appVersion: String(info?.version || base.appVersion),
      buildNumber: String(info?.build || base.buildNumber),
      deviceName: String(info?.name || base.deviceName || ""),
    };
  } catch {
    return base;
  }
}
