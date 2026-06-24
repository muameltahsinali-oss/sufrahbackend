import { create } from "zustand";
import { menuApi } from "../features/menu/menu.api";
import { readStoredAuthUserId } from "../lib/authUserStorage";
import { normalizeMenuSettings } from "../lib/menuSettings";
import { setActiveMenuIdResolver } from "../lib/store/activeMenuBridge";

function coerceMenuSettings(settings) {
  if (typeof settings === "string") {
    try {
      const parsed = JSON.parse(settings);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return settings && typeof settings === "object" ? settings : {};
}

function settingsSnapshot(settings) {
  return JSON.stringify(normalizeMenuSettings(coerceMenuSettings(settings)));
}

const ACTIVE_MENU_KEY = "safrah_active_menu_v2";
const LEGACY_ACTIVE_MENU_KEY = "safrah_active_menu_v1";
const LAST_MENU_ID_PREFIX = "safrah_last_menu_id_v1";

function lastMenuKey(userId) {
  return userId ? `${LAST_MENU_ID_PREFIX}_${userId}` : LAST_MENU_ID_PREFIX;
}

function purgeLegacyMenuStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_ACTIVE_MENU_KEY);
    window.localStorage.removeItem(LAST_MENU_ID_PREFIX);
  } catch {
    // ignore
  }
}

function writeLastMenuId(id, userId) {
  if (typeof window === "undefined" || !userId) return;
  try {
    if (id) window.localStorage.setItem(lastMenuKey(userId), String(id));
    else window.localStorage.removeItem(lastMenuKey(userId));
  } catch {
    // ignore
  }
}

function readStoredMenu() {
  if (typeof window === "undefined") return null;
  purgeLegacyMenuStorage();
  const userId = readStoredAuthUserId();
  if (!userId) return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_MENU_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (String(parsed.userId) !== userId) return null;
    const menu = parsed.menu;
    if (!menu?.id) return null;
    return menu;
  } catch {
    return null;
  }
}

function writeStoredMenu(menu) {
  if (typeof window === "undefined") return;
  purgeLegacyMenuStorage();
  const userId = readStoredAuthUserId();
  try {
    if (!menu || !userId) {
      window.localStorage.removeItem(ACTIVE_MENU_KEY);
      return;
    }
    window.localStorage.setItem(
      ACTIVE_MENU_KEY,
      JSON.stringify({
        userId,
        menu,
      }),
    );
  } catch {
    // ignore
  }
}

let storageListenerBound = false;

function bindStorageListener() {
  if (typeof window === "undefined" || storageListenerBound) return;
  storageListenerBound = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== ACTIVE_MENU_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue);
      if (!parsed?.menu?.id) return;
      const userId = readStoredAuthUserId();
      if (!userId || String(parsed.userId) !== userId) return;
      const current = useMenuContext.getState().activeMenu;
      if (!current || String(current.id) !== String(parsed.menu.id)) return;
      useMenuContext.setState({
        activeMenu: { ...parsed.menu, id: Number(parsed.menu.id) },
        hydrated: true,
      });
    } catch {
      // ignore
    }
  });
}

export const useMenuContext = create((set, get) => ({
  hydrated: false,
  activeMenu: null,

  hydrate: () => {
    bindStorageListener();
    const stored = readStoredMenu();
    set({ activeMenu: stored, hydrated: true });
  },

  setActiveMenu: (menu) => {
    const next = menu && menu.id ? { ...menu, id: Number(menu.id) } : null;
    const userId = readStoredAuthUserId();
    writeStoredMenu(next);
    if (next?.id && userId) writeLastMenuId(next.id, userId);
    else if (userId) writeLastMenuId(null, userId);
    set({ activeMenu: next, hydrated: true });
  },

  clearActiveMenu: () => {
    const userId = readStoredAuthUserId();
    writeStoredMenu(null);
    if (userId) writeLastMenuId(null, userId);
    set({ activeMenu: null, hydrated: true });
  },

  refreshActiveMenu: async () => {
    const current = get().activeMenu;
    const id = current?.id;
    if (!id) return null;
    try {
      const json = await menuApi.getMenu(id);
      const fresh = json?.data;
      if (!fresh?.id) return null;
      const normalizedFresh = {
        ...fresh,
        settings: normalizeMenuSettings(coerceMenuSettings(fresh.settings)),
      };
      const settingsChanged = settingsSnapshot(current.settings) !== settingsSnapshot(normalizedFresh.settings);
      const mallsChanged = JSON.stringify(current.malls ?? []) !== JSON.stringify(normalizedFresh.malls ?? []);
      const mallFlagChanged = current.is_mall_restaurant !== normalizedFresh.is_mall_restaurant;
      if (settingsChanged || mallsChanged || mallFlagChanged) {
        get().setActiveMenu(normalizedFresh);
      }
      return normalizedFresh;
    } catch {
      get().clearActiveMenu();
    }
    return null;
  },

  // Convenience
  getActiveMenuId: () => {
    const m = get().activeMenu;
    return m?.id ? Number(m.id) : null;
  },
}));

setActiveMenuIdResolver(() => useMenuContext.getState().getActiveMenuId());
