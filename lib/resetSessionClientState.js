import { useActiveMenuStore } from "../store/activeMenuStore";
import { useMenuContext } from "../store/menuContext";
import { useMenuStore } from "../store/menuStore";
import { useUserPlanStore } from "../store/userPlanStore";

/** Keys that must never survive logout or account switch. */
export const SESSION_SCOPED_STORAGE_KEYS = [
  "safrah_active_menu_v1",
  "safrah_active_menu_v2",
  "safrah_last_menu_id_v1",
  "safrah_active_menu_id_v1",
  "safrah_published_menu_v1",
  "safrah_user_subscription_v1",
];

export function clearSessionScopedStorage() {
  if (typeof window === "undefined") return;
  for (const key of SESSION_SCOPED_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
  try {
    const scopedKeys = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key?.startsWith("safrah_last_menu_id_v1_")) scopedKeys.push(key);
    }
    scopedKeys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // ignore
  }
}

/** Clears persisted session data and in-memory dashboard stores. */
export function resetSessionClientState() {
  clearSessionScopedStorage();
  if (typeof window === "undefined") return;

  useMenuContext.setState({ activeMenu: null, hydrated: false });
  useMenuStore.getState().resetSession?.();
  useActiveMenuStore.getState().clearActiveMenu();
  useUserPlanStore.setState({
    user: { plan: "free", subscription_status: "active" },
    hydrated: false,
  });
  useMenuContext.getState().hydrate();
}
