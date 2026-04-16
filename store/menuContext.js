import { create } from "zustand";

const ACTIVE_MENU_KEY = "safrah_active_menu_v1";
const LAST_MENU_ID_KEY = "safrah_last_menu_id_v1";

function writeLastMenuId(id) {
  if (typeof window === "undefined") return;
  try {
    if (id) window.localStorage.setItem(LAST_MENU_ID_KEY, String(id));
  } catch {
    // ignore
  }
}

function readStoredMenu() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_MENU_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (!parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredMenu(menu) {
  if (typeof window === "undefined") return;
  try {
    if (!menu) window.localStorage.removeItem(ACTIVE_MENU_KEY);
    else window.localStorage.setItem(ACTIVE_MENU_KEY, JSON.stringify(menu));
  } catch {
    // ignore
  }
}

export const useMenuContext = create((set, get) => ({
  hydrated: false,
  activeMenu: null,

  hydrate: () => {
    const stored = readStoredMenu();
    set({ activeMenu: stored, hydrated: true });
  },

  setActiveMenu: (menu) => {
    const next = menu && menu.id ? { ...menu, id: Number(menu.id) } : null;
    writeStoredMenu(next);
    if (next?.id) writeLastMenuId(next.id);
    set({ activeMenu: next, hydrated: true });
  },

  clearActiveMenu: () => {
    writeStoredMenu(null);
    set({ activeMenu: null, hydrated: true });
  },

  // Convenience
  getActiveMenuId: () => {
    const m = get().activeMenu;
    return m?.id ? Number(m.id) : null;
  },
}));

