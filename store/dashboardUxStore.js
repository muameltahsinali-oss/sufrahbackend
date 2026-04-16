import { create } from "zustand";

const STORAGE_KEY = "safrah_dashboard_ux_v1";

function readStored() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function writeStored(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

function persist(next) {
  writeStored(next);
  return next;
}

export const useDashboardUxStore = create((set, get) => ({
  hydrated: false,
  mode: "basic", // basic | advanced
  tourCompleted: false,
  progress: {
    restaurantInfo: false,
    templateChosen: false,
    firstItemAdded: false,
    published: false,
  },

  hydrate: () => {
    const stored = readStored();
    const safe = {
      mode: stored?.mode === "advanced" ? "advanced" : "basic",
      tourCompleted: Boolean(stored?.tourCompleted),
      progress: {
        restaurantInfo: Boolean(stored?.progress?.restaurantInfo),
        templateChosen: Boolean(stored?.progress?.templateChosen),
        firstItemAdded: Boolean(stored?.progress?.firstItemAdded),
        published: Boolean(stored?.progress?.published),
      },
    };
    set({ ...safe, hydrated: true });
  },

  setMode: (mode) => {
    const nextMode = mode === "advanced" ? "advanced" : "basic";
    const next = { ...get(), mode: nextMode };
    set({ mode: nextMode });
    persist({
      mode: next.mode,
      tourCompleted: next.tourCompleted,
      progress: next.progress,
    });
  },

  completeTour: () => {
    const next = { ...get(), tourCompleted: true };
    set({ tourCompleted: true });
    persist({
      mode: next.mode,
      tourCompleted: true,
      progress: next.progress,
    });
  },

  markProgress: (key) => {
    const allowed = ["restaurantInfo", "templateChosen", "firstItemAdded", "published"];
    if (!allowed.includes(key)) return;
    const current = get().progress || {};
    if (current[key]) return;
    const nextProgress = { ...current, [key]: true };
    const next = { ...get(), progress: nextProgress };
    set({ progress: nextProgress });
    persist({
      mode: next.mode,
      tourCompleted: next.tourCompleted,
      progress: next.progress,
    });
  },
}));
