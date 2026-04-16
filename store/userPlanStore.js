import { create } from "zustand";
import { normalizeUser } from "../lib/permissions";

const STORAGE_KEY = "safrah_user_subscription_v1";

function readStored() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStored(user) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

/**
 * Subscription state until API provides `user` object.
 * Shape matches SaaS expectations: user.plan, user.subscription_status
 */
export const useUserPlanStore = create((set, get) => ({
  hydrated: false,
  /** @type {{ plan: string, subscription_status: string }} */
  user: { plan: "free", subscription_status: "active" },

  hydrate: () => {
    const stored = readStored();
    const base = stored && typeof stored === "object" ? stored : {};
    set({
      user: normalizeUser(base),
      hydrated: true,
    });
  },

  /**
   * @param {Partial<{ plan: string, subscription_status: string }>} patch
   */
  setUser: (patch) => {
    const next = normalizeUser({ ...get().user, ...patch });
    writeStored(next);
    set({ user: next });
  },

  /** Demo / billing UI until Stripe webhook exists */
  setPlan: (plan) => {
    const next = normalizeUser({ ...get().user, plan });
    writeStored(next);
    set({ user: next });
  },

  setSubscriptionStatus: (subscription_status) => {
    const next = normalizeUser({ ...get().user, subscription_status });
    writeStored(next);
    set({ user: next });
  },
}));
