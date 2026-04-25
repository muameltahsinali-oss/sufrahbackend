import { create } from "zustand";

const STORAGE_KEY = "safrah_dashboard_ux_v1";
const ONBOARDING_STEPS = ["entryChosen", "aiCompleted", "wizardStarted", "wizardCompleted", "published"];
const PROGRESS_KEYS = ["restaurantInfo", "templateChosen", "firstItemAdded", "published"];

function sanitizeOnboarding(value) {
  const input = value && typeof value === "object" ? value : {};
  return {
    entryChosen: input.entryChosen === "ai" || input.entryChosen === "wizard" ? input.entryChosen : null,
    aiCompleted: Boolean(input.aiCompleted),
    wizardStarted: Boolean(input.wizardStarted),
    wizardCompleted: Boolean(input.wizardCompleted),
    published: Boolean(input.published),
  };
}

function migrateLegacyOnboarding(stored, userId) {
  const key = String(userId || "").trim();
  const next = sanitizeOnboarding(stored?.onboardingByUser?.[key]);
  if (!key) return next;

  if (stored?.aiOnboardingDoneByUser?.[key]) {
    next.entryChosen = next.entryChosen || "ai";
    next.aiCompleted = true;
  }
  if (stored?.progress?.restaurantInfo || stored?.progress?.templateChosen) {
    next.entryChosen = next.entryChosen || "wizard";
    next.wizardStarted = true;
  }
  if (stored?.progress?.published) {
    next.published = true;
    next.wizardCompleted = next.wizardCompleted || next.entryChosen === "wizard";
  }
  return next;
}

function buildPersistPayload(state) {
  return {
    mode: state.mode,
    tourCompleted: state.tourCompleted,
    aiOnboardingDoneByUser: state.aiOnboardingDoneByUser,
    onboardingByUser: state.onboardingByUser,
    progress: state.progress,
  };
}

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
  aiOnboardingDoneByUser: {},
  onboardingByUser: {},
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
      aiOnboardingDoneByUser:
        stored?.aiOnboardingDoneByUser && typeof stored.aiOnboardingDoneByUser === "object"
          ? Object.fromEntries(
              Object.entries(stored.aiOnboardingDoneByUser)
                .filter(([k, v]) => Boolean(k) && Boolean(v))
                .map(([k]) => [String(k), true]),
            )
          : {},
      onboardingByUser:
        stored?.onboardingByUser && typeof stored.onboardingByUser === "object"
          ? Object.fromEntries(
              Object.entries(stored.onboardingByUser)
                .filter(([k]) => Boolean(k))
                .map(([k, v]) => [String(k), sanitizeOnboarding(v)]),
            )
          : {},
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
    persist(buildPersistPayload(next));
  },

  completeTour: () => {
    const next = { ...get(), tourCompleted: true };
    set({ tourCompleted: true });
    persist(buildPersistPayload(next));
  },

  completeAiOnboardingFor: (userId) => {
    const key = String(userId || "").trim();
    if (!key) return;
    const current = get().aiOnboardingDoneByUser || {};
    if (current[key]) return;
    const nextMap = { ...current, [key]: true };
    const existingOnboarding = get().onboardingByUser || {};
    const nextOnboarding = {
      ...existingOnboarding,
      [key]: {
        ...sanitizeOnboarding(existingOnboarding[key]),
        entryChosen: sanitizeOnboarding(existingOnboarding[key]).entryChosen || "ai",
        aiCompleted: true,
      },
    };
    const next = { ...get(), aiOnboardingDoneByUser: nextMap, onboardingByUser: nextOnboarding };
    set({ aiOnboardingDoneByUser: nextMap, onboardingByUser: nextOnboarding });
    persist(buildPersistPayload(next));
  },

  setOnboardingEntryFor: (userId, entry) => {
    const key = String(userId || "").trim();
    if (!key) return;
    if (entry !== "ai" && entry !== "wizard") return;
    const current = get().onboardingByUser || {};
    const safe = sanitizeOnboarding(current[key]);
    const nextOnboarding = {
      ...current,
      [key]: {
        ...safe,
        entryChosen: entry,
        wizardStarted: entry === "wizard" ? true : safe.wizardStarted,
      },
    };
    const next = { ...get(), onboardingByUser: nextOnboarding };
    set({ onboardingByUser: nextOnboarding });
    persist(buildPersistPayload(next));
  },

  markOnboardingStepFor: (userId, step, value = true) => {
    const key = String(userId || "").trim();
    if (!key || !ONBOARDING_STEPS.includes(step)) return;
    const current = get().onboardingByUser || {};
    const safe = sanitizeOnboarding(current[key]);
    const nextOnboarding = { ...current, [key]: { ...safe, [step]: Boolean(value) } };
    const next = { ...get(), onboardingByUser: nextOnboarding };
    set({ onboardingByUser: nextOnboarding });
    persist(buildPersistPayload(next));
  },

  getOnboardingFor: (userId) => {
    const key = String(userId || "").trim();
    if (!key) return sanitizeOnboarding(null);
    const state = get();
    const merged = {
      ...migrateLegacyOnboarding(readStored(), key),
      ...sanitizeOnboarding(state.onboardingByUser?.[key]),
    };
    return sanitizeOnboarding(merged);
  },

  markProgress: (key) => {
    if (!PROGRESS_KEYS.includes(key)) return;
    const current = get().progress || {};
    if (current[key]) return;
    const nextProgress = { ...current, [key]: true };
    const next = { ...get(), progress: nextProgress };
    set({ progress: nextProgress });
    persist(buildPersistPayload(next));
  },
}));
