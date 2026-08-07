"use client";

/**
 * Device registration client — posts to Laravel when endpoint exists.
 * Schema aligns with the approved plan (user, restaurant, UUID, FCM, last_seen…).
 */

import { api } from "../api/apiClient";
import { resolveNativeAppMeta } from "./appVersion";

const DEVICE_UUID_KEY = "tawlah_device_uuid_v1";

function randomId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `dev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateDeviceUuid() {
  if (typeof window === "undefined") return "";
  try {
    let id = window.localStorage.getItem(DEVICE_UUID_KEY);
    if (!id) {
      id = randomId();
      window.localStorage.setItem(DEVICE_UUID_KEY, id);
    }
    return id;
  } catch {
    return randomId();
  }
}

/**
 * @param {{ restaurantId?: string|number|null, fcmToken?: string|null, status?: string }} payload
 */
export async function registerDeviceSession(payload = {}) {
  const meta = await resolveNativeAppMeta();
  const body = {
    device_uuid: getOrCreateDeviceUuid(),
    restaurant_id: payload.restaurantId ?? null,
    platform: meta.platform,
    app_version: meta.appVersion,
    build_number: meta.buildNumber,
    device_name: meta.deviceName || payload.deviceName || null,
    os_version: meta.osVersion || null,
    fcm_token: payload.fcmToken || null,
    status: payload.status || "active",
    user_agent: meta.userAgent || null,
  };

  try {
    return await api.post("/devices/register", body);
  } catch (err) {
    // Endpoint may not exist until backend phase 3 — fail soft.
    if (typeof console !== "undefined") {
      console.info("[device-register] skipped or failed", err?.message || err);
    }
    return { ok: false, deferred: true, body };
  }
}
