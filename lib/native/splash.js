"use client";

/**
 * Hide the native Capacitor splash once the web shell is ready.
 * Safe no-op on web / when the plugin is unavailable.
 */
export async function hideNativeSplash() {
  if (typeof window === "undefined") return;
  try {
    const mod = await import("@capacitor/splash-screen").catch(() => null);
    await mod?.SplashScreen?.hide?.();
  } catch {
    try {
      await window.Capacitor?.Plugins?.SplashScreen?.hide?.();
    } catch {
      /* ignore */
    }
  }
}
