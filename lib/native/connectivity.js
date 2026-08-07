"use client";

/**
 * Network connectivity helpers for restaurant app offline screen.
 */

export function getOnlineStatus() {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine !== false;
}

/**
 * @param {{ onOnline?: () => void, onOffline?: () => void }} handlers
 * @returns {() => void}
 */
export function subscribeConnectivity(handlers) {
  if (typeof window === "undefined") return () => {};

  const onOnline = () => handlers.onOnline?.();
  const onOffline = () => handlers.onOffline?.();

  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);

  let capHandle = null;
  (async () => {
    try {
      const mod = await import("@capacitor/network").catch(() => null);
      const Network = mod?.Network;
      if (!Network?.addListener) return;
      capHandle = await Network.addListener("networkStatusChange", (status) => {
        if (status?.connected) handlers.onOnline?.();
        else handlers.onOffline?.();
      });
    } catch {
      /* optional plugin */
    }
  })();

  return () => {
    window.removeEventListener("online", onOnline);
    window.removeEventListener("offline", onOffline);
    try {
      capHandle?.remove?.();
    } catch {
      /* ignore */
    }
  };
}
