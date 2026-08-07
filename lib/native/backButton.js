"use client";

/**
 * Android back-button behavior for the restaurant app shell.
 * - Pop history when possible (non-root)
 * - On root tabs: require double-press within windowMs to exit
 */

const ROOT_PATHS = new Set([
  "/app",
  "/app/",
  "/app/home",
  "/app/orders",
  "/app/menu",
  "/app/account",
  "/app/login",
]);

export function isRestaurantAppRootPath(pathname) {
  const p = String(pathname || "").replace(/\/+$/, "") || "/app";
  return ROOT_PATHS.has(p) || ROOT_PATHS.has(`${p}/`);
}

/**
 * @param {{ pathname: string, onToast?: (msg: string) => void, exitConfirmMs?: number }} opts
 * @returns {() => void} cleanup
 */
export function attachAndroidBackHandler(opts) {
  const exitConfirmMs = Number(opts.exitConfirmMs) || 2000;
  let lastBackAt = 0;
  let listenerHandle = null;

  async function setup() {
    try {
      const mod = await import("@capacitor/app").catch(() => null);
      const App = mod?.App;
      if (!App?.addListener) return;

      listenerHandle = await App.addListener("backButton", ({ canGoBack }) => {
        const path = opts.pathname || (typeof window !== "undefined" ? window.location.pathname : "");
        const onRoot = isRestaurantAppRootPath(path);

        if (!onRoot && typeof window !== "undefined" && (canGoBack || window.history.length > 1)) {
          window.history.back();
          return;
        }

        const now = Date.now();
        if (now - lastBackAt < exitConfirmMs) {
          App.exitApp?.();
          return;
        }
        lastBackAt = now;
        opts.onToast?.("اضغط مرة أخرى للخروج");
      });
    } catch {
      /* Capacitor not available on web */
    }
  }

  setup();

  return () => {
    try {
      listenerHandle?.remove?.();
    } catch {
      /* ignore */
    }
  };
}
