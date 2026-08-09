"use client";

/**
 * Capacitor Push Notifications (FCM on Android).
 * Requires google-services.json in mobile/android/app for a real token.
 * Soft-fails when plugin/credentials are unavailable.
 */

import { registerDeviceSession } from "./deviceRegistration";

const FCM_TOKEN_KEY = "tawlah_fcm_token_v1";

function saveToken(token) {
  try {
    if (token) window.localStorage.setItem(FCM_TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
}

export function getCachedFcmToken() {
  try {
    return window.localStorage.getItem(FCM_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

/**
 * @param {{ restaurantId?: string|number|null, onNotification?: (n: any) => void }} opts
 * @returns {Promise<() => void>} cleanup
 */
export async function initPushNotifications(opts = {}) {
  if (typeof window === "undefined") return () => {};

  let cleanupFns = [];

  try {
    const mod = await import("@capacitor/push-notifications").catch(() => null);
    const PushNotifications = mod?.PushNotifications;
    if (!PushNotifications) return () => {};

    const perm = await PushNotifications.requestPermissions();
    if (perm?.receive !== "granted") {
      await registerDeviceSession({ restaurantId: opts.restaurantId, fcmToken: null });
      return () => {};
    }

    await PushNotifications.register();

    const regHandle = await PushNotifications.addListener("registration", async (token) => {
      const value = token?.value || "";
      saveToken(value);
      await registerDeviceSession({ restaurantId: opts.restaurantId, fcmToken: value });
    });
    cleanupFns.push(() => regHandle?.remove?.());

    const errHandle = await PushNotifications.addListener("registrationError", (err) => {
      console.info("[push] registration error", err);
    });
    cleanupFns.push(() => errHandle?.remove?.());

    const recvHandle = await PushNotifications.addListener("pushNotificationReceived", (notification) => {
      opts.onNotification?.(notification);
    });
    cleanupFns.push(() => recvHandle?.remove?.());

    const actionHandle = await PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
      opts.onNotification?.(action?.notification);
      try {
        const data = action?.notification?.data || {};
        const orderId = data.order_id || data.orderId;
        if (orderId && typeof window !== "undefined") {
          window.location.href = `/app/orders`;
        }
      } catch {
        /* ignore */
      }
    });
    cleanupFns.push(() => actionHandle?.remove?.());

    // Re-register with cached token if we already have one
    const cached = getCachedFcmToken();
    if (cached) {
      await registerDeviceSession({ restaurantId: opts.restaurantId, fcmToken: cached });
    }
  } catch (err) {
    console.info("[push] init skipped", err?.message || err);
    await registerDeviceSession({ restaurantId: opts.restaurantId }).catch(() => {});
  }

  return () => {
    cleanupFns.forEach((fn) => {
      try {
        fn();
      } catch {
        /* ignore */
      }
    });
  };
}
