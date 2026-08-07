/**
 * Observability hooks for restaurant native app.
 * Wire Sentry / Firebase Analytics here without calling vendors from UI pages.
 */

export function trackAppEvent(name, props = {}) {
  try {
    if (typeof window !== "undefined" && window.__TAWLAH_ANALYTICS__?.track) {
      window.__TAWLAH_ANALYTICS__.track(name, props);
      return;
    }
  } catch {
    /* ignore */
  }
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.debug("[analytics]", name, props);
  }
}

export function trackAppError(error, context = {}) {
  try {
    if (typeof window !== "undefined" && window.__TAWLAH_CRASH__?.capture) {
      window.__TAWLAH_CRASH__.capture(error, context);
      return;
    }
  } catch {
    /* ignore */
  }
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.debug("[crash]", error, context);
  }
}
