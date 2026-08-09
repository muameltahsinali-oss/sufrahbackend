"use client";

/**
 * Keep the screen awake on cashier order views.
 * Uses the browser Wake Lock API (works in Android WebView / Chrome).
 * Falls back to a no-op when unsupported.
 */

let wakeLock = null;
let enabledCount = 0;

async function requestLock() {
  if (typeof navigator === "undefined" || !navigator.wakeLock?.request) return false;
  try {
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener?.("release", () => {
      wakeLock = null;
    });
    return true;
  } catch {
    return false;
  }
}

export async function enableKeepAwake() {
  if (typeof window === "undefined") return false;
  enabledCount += 1;
  if (enabledCount === 1) {
    const ok = await requestLock();
    // Re-acquire after tab visibility returns
    if (ok && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibility);
    }
    return ok;
  }
  return Boolean(wakeLock);
}

function onVisibility() {
  if (document.visibilityState === "visible" && enabledCount > 0 && !wakeLock) {
    void requestLock();
  }
}

export async function disableKeepAwake() {
  if (typeof window === "undefined") return;
  enabledCount = Math.max(0, enabledCount - 1);
  if (enabledCount === 0) {
    try {
      document.removeEventListener("visibilitychange", onVisibility);
      await wakeLock?.release?.();
    } catch {
      /* ignore */
    }
    wakeLock = null;
  }
}
