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

/** Single accordion open group in sidebar (task-based nav) */
export const NAV_GROUP_IDS = ["home", "myMenu", "orders", "sharing", "settings"];

const DEFAULT_EXPANDED_NAV_GROUP = "myMenu";

function sanitizeExpandedNavGroupId(value) {
  const v = String(value || "").trim();
  return NAV_GROUP_IDS.includes(v) ? v : DEFAULT_EXPANDED_NAV_GROUP;
}

/** Migrate legacy independent section toggles to one expanded group */
function migrateNavSectionOpenToExpandedGroup(stored) {
  const legacy = stored?.navSectionOpen;
  if (!legacy || typeof legacy !== "object") return null;
  if (legacy.menu !== false) return "myMenu";
  if (legacy.overview !== false) return "home";
  if (legacy.orders !== false) return "orders";
  if (legacy.settings !== false) return "settings";
  return DEFAULT_EXPANDED_NAV_GROUP;
}

function sanitizeSetupByUserEntry(value) {
  const input = value && typeof value === "object" ? value : {};
  return {
    designCustomizeDone: Boolean(input.designCustomizeDone),
    shareFlowDone: Boolean(input.shareFlowDone),
  };
}

function buildPersistPayload(state) {
  return {
    mode: state.mode,
    tourCompleted: state.tourCompleted,
    aiOnboardingDoneByUser: state.aiOnboardingDoneByUser,
    onboardingByUser: state.onboardingByUser,
    authOnboardingCompletedByUser: state.authOnboardingCompletedByUser,
    progress: state.progress,
    itemsVoicePanelExpanded: state.itemsVoicePanelExpanded,
    expandedNavGroupId: state.expandedNavGroupId,
    setupByUser: state.setupByUser,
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
  authOnboardingCompletedByUser: {},
  progress: {
    restaurantInfo: false,
    templateChosen: false,
    firstItemAdded: false,
    published: false,
  },
  /** Voice tools panel on items page: description row visible */
  itemsVoicePanelExpanded: false,
  /** Which sidebar accordion group is expanded (exactly one at a time) */
  expandedNavGroupId: DEFAULT_EXPANDED_NAV_GROUP,
  /** Per-user guided setup (design visit/save, share actions) */
  setupByUser: {},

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
      authOnboardingCompletedByUser:
        stored?.authOnboardingCompletedByUser && typeof stored.authOnboardingCompletedByUser === "object"
          ? Object.fromEntries(
              Object.entries(stored.authOnboardingCompletedByUser)
                .filter(([k, v]) => Boolean(k) && Boolean(v))
                .map(([k]) => [String(k), true]),
            )
          : {},
      progress: {
        restaurantInfo: Boolean(stored?.progress?.restaurantInfo),
        templateChosen: Boolean(stored?.progress?.templateChosen),
        firstItemAdded: Boolean(stored?.progress?.firstItemAdded),
        published: Boolean(stored?.progress?.published),
      },
      itemsVoicePanelExpanded: Boolean(stored?.itemsVoicePanelExpanded),
      expandedNavGroupId: (() => {
        if (stored?.expandedNavGroupId) return sanitizeExpandedNavGroupId(stored.expandedNavGroupId);
        const migrated = migrateNavSectionOpenToExpandedGroup(stored);
        return migrated ? sanitizeExpandedNavGroupId(migrated) : DEFAULT_EXPANDED_NAV_GROUP;
      })(),
      setupByUser:
        stored?.setupByUser && typeof stored.setupByUser === "object"
          ? Object.fromEntries(
              Object.entries(stored.setupByUser)
                .filter(([k]) => Boolean(k))
                .map(([k, v]) => [String(k), sanitizeSetupByUserEntry(v)]),
            )
          : {},
    };
    set({ ...safe, hydrated: true });
  },

  markSetupDesignCustomizeFor: (userId) => {
    const key = String(userId || "").trim();
    if (!key) return;
    const current = get().setupByUser || {};
    const prev = sanitizeSetupByUserEntry(current[key]);
    if (prev.designCustomizeDone) return;
    const nextSetup = { ...current, [key]: { ...prev, designCustomizeDone: true } };
    const next = { ...get(), setupByUser: nextSetup };
    set({ setupByUser: nextSetup });
    persist(buildPersistPayload(next));
  },

  markSetupShareCompleteFor: (userId) => {
    const key = String(userId || "").trim();
    if (!key) return;
    const current = get().setupByUser || {};
    const prev = sanitizeSetupByUserEntry(current[key]);
    if (prev.shareFlowDone) return;
    const nextSetup = { ...current, [key]: { ...prev, shareFlowDone: true } };
    const next = { ...get(), setupByUser: nextSetup };
    set({ setupByUser: nextSetup });
    persist(buildPersistPayload(next));
  },

  setMode: (mode) => {
    const nextMode = mode === "advanced" ? "advanced" : "basic";
    const next = { ...get(), mode: nextMode };
    set({ mode: nextMode });
    persist(buildPersistPayload(next));
  },

  setAuthOnboardingCompletedFor: (userId, value = true) => {
    const key = String(userId || "").trim();
    if (!key) return;
    const current = get().authOnboardingCompletedByUser || {};
    const nextValue = Boolean(value);
    if (current[key] === nextValue) return;
    const nextMap = { ...current, [key]: nextValue };
    const next = { ...get(), authOnboardingCompletedByUser: nextMap };
    set({ authOnboardingCompletedByUser: nextMap });
    persist(buildPersistPayload(next));
  },

  isAuthOnboardingCompletedFor: (userId) => {
    const key = String(userId || "").trim();
    if (!key) return false;
    return Boolean(get().authOnboardingCompletedByUser?.[key]);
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

  toggleItemsVoicePanelExpanded: () => {
    const nextExpanded = !get().itemsVoicePanelExpanded;
    const next = { ...get(), itemsVoicePanelExpanded: nextExpanded };
    set({ itemsVoicePanelExpanded: nextExpanded });
    persist(buildPersistPayload(next));
  },

  setExpandedNavGroupId: (groupId) => {
    const id = sanitizeExpandedNavGroupId(groupId);
    const next = { ...get(), expandedNavGroupId: id };
    set({ expandedNavGroupId: id });
    persist(buildPersistPayload(next));
  },

  /** Accordion: open this group; clicking the already-open header falls back to myMenu */
  toggleNavAccordion: (groupId) => {
    const id = String(groupId || "").trim();
    if (!NAV_GROUP_IDS.includes(id)) return;
    const current = get().expandedNavGroupId;
    const nextId = current === id ? DEFAULT_EXPANDED_NAV_GROUP : id;
    const next = { ...get(), expandedNavGroupId: nextId };
    set({ expandedNavGroupId: nextId });
    persist(buildPersistPayload(next));
  },
}));
