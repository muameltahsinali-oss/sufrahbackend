import { create } from "zustand";
import { isEntitled, normalizeUser, parseSubscriptionUser } from "../lib/permissions";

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

const DEFAULT_USER = {
  plan: "starter",
  subscription_status: "trialing",
  is_entitled: true,
  trial_ends_at: null,
  trial_days_left: null,
  usage: {},
  quotas: {},
};

export const useUserPlanStore = create((set, get) => ({
  hydrated: false,
  user: DEFAULT_USER,

  hydrate: () => {
    const stored = readStored();
    const base = stored && typeof stored === "object" ? stored : {};
    const user = normalizeUser(base);
    set({ user, hydrated: true });
  },

  /**
   * @param {Partial<typeof DEFAULT_USER>} patch
   */
  setUser: (patch) => {
    const next = normalizeUser({ ...get().user, ...patch });
    writeStored(next);
    set({ user: next });
  },

  setPlan: (plan) => {
    const next = normalizeUser({
      ...get().user,
      plan,
      subscription_status: "active",
      is_entitled: true,
    });
    writeStored(next);
    set({ user: next });
  },

  setSubscriptionStatus: (subscription_status) => {
    const next = normalizeUser({ ...get().user, subscription_status });
    writeStored(next);
    set({ user: next });
  },

  /** Full replace from /auth/me */
  setFromApiUser: (apiUser) => {
    const parsed = parseSubscriptionUser(apiUser);
    writeStored(parsed);
    set({ user: parsed });
  },

  getIsEntitled: () => isEntitled(get().user),
}));
