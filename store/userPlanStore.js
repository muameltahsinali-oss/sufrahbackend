import { create } from "zustand";
import { isSubscriptionActive, normalizeUser } from "../lib/permissions";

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
    let user = normalizeUser(base);
    // Local billing demo: Pro in storage but a stale status (e.g. canceled) revokes template access
    // while the billing page still shows Pro — repair to active so plan + entitlements match.
    if (user.plan === "pro" && !isSubscriptionActive(user)) {
      user = normalizeUser({ ...user, subscription_status: "active" });
      writeStored(user);
    }
    set({
      user,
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
    const next = normalizeUser({
      ...get().user,
      plan,
      subscription_status: "active",
    });
    writeStored(next);
    set({ user: next });
  },

  setSubscriptionStatus: (subscription_status) => {
    const next = normalizeUser({ ...get().user, subscription_status });
    writeStored(next);
    set({ user: next });
  },
}));
