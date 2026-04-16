import { create } from "zustand";

const ACTIVE_MENU_KEY = "safrah_active_menu_id_v1";

function getStoredActiveMenuId() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(ACTIVE_MENU_KEY) || "";
  } catch {
    return "";
  }
}

function setStoredActiveMenuId(id) {
  if (typeof window === "undefined") return;
  try {
    if (!id) window.localStorage.removeItem(ACTIVE_MENU_KEY);
    else window.localStorage.setItem(ACTIVE_MENU_KEY, String(id));
  } catch {
    // ignore
  }
}

export const useActiveMenuStore = create((set, get) => ({
  // Important for Next.js hydration:
  // keep initial value stable across server/client, then hydrate after mount.
  activeMenuId: "",
  hydrated: false,

  setActiveMenuId: (id) => {
    const next = id ? String(id) : "";
    setStoredActiveMenuId(next);
    set({ activeMenuId: next, hydrated: true });
  },

  clearActiveMenu: () => {
    setStoredActiveMenuId("");
    set({ activeMenuId: "", hydrated: true });
  },

  // Useful if localStorage changes outside Zustand (other tabs / legacy code)
  hydrateFromStorage: () => {
    const stored = getStoredActiveMenuId();
    const next = stored || "";
    if (next !== get().activeMenuId) set({ activeMenuId: next, hydrated: true });
    else if (!get().hydrated) set({ hydrated: true });
  },
}));

