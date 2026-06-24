import { create } from "zustand";
import { normalizeMenuSettings } from "../../lib/menuSettings";
import { buildPreviewSettings, buildSaveSignature } from "./buildPreviewSettings";
import { setPathValue } from "./setPathValue";
import {
  createSectionEntry,
  duplicateSectionEntry,
  canRemoveSection,
} from "./sectionUtils";
import { canAddSection, getSectionTypeEntry } from "./sectionCatalog";

const HISTORY_CAP = 32;

function indexOfSectionId(list, id) {
  const target = String(id || "");
  if (!target || !Array.isArray(list)) return -1;
  return list.findIndex((s) => String(s?.id || "") === target);
}

function snapshot(settings, template) {
  return {
    draftSettings: JSON.parse(JSON.stringify(settings)),
    draftTemplate: String(template || "fast-food-modern"),
  };
}

/**
 * Visual editor state: draft vs saved, undo/redo, path updates.
 * Page-level UI (mode, device, zoom) stays in the editor route component.
 */
export const useEditorStore = create((set, get) => ({
  draftSettings: normalizeMenuSettings({}),
  draftTemplate: "fast-food-modern",

  /** Last persisted snapshot (null until hydrate) */
  savedSettings: null,
  savedTemplate: null,
  savedSig: null,

  history: [],
  future: [],
  lastHistoryPush: 0,

  /** Full replace from API / initial load */
  hydrate: ({ settings, template }) => {
    const d = normalizeMenuSettings(settings || {});
    const t = String(template || "fast-food-modern");
    const sig = buildSaveSignature(t, d);
    set({
      draftSettings: d,
      draftTemplate: t,
      savedSettings: JSON.parse(JSON.stringify(d)),
      savedTemplate: t,
      savedSig: sig,
      history: [],
      future: [],
      lastHistoryPush: 0,
    });
  },

  markSaved: () => {
    const { draftSettings, draftTemplate } = get();
    const d = JSON.parse(JSON.stringify(draftSettings));
    const t = String(draftTemplate || "fast-food-modern");
    const sig = buildSaveSignature(t, draftSettings);
    set({
      savedSettings: d,
      savedTemplate: t,
      savedSig: sig,
      future: [],
    });
  },

  resetToSaved: () => {
    const { savedSettings, savedTemplate } = get();
    if (!savedSettings) return;
    const { draftSettings, draftTemplate, history } = get();
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: normalizeMenuSettings(JSON.parse(JSON.stringify(savedSettings))),
      draftTemplate: String(savedTemplate || "fast-food-modern"),
      lastHistoryPush: Date.now(),
    });
  },

  /** Push current state to history, then apply updater (debounced). */
  patchDraft: (updater) => {
    const now = Date.now();
    const state = get();
    const { draftSettings, draftTemplate, history, lastHistoryPush } = state;
    let newHistory = history;
    let newLast = lastHistoryPush;
    if (now - lastHistoryPush > 400) {
      newHistory = [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)];
      newLast = now;
    }
    const nextDraft = normalizeMenuSettings(updater(draftSettings));
    set({
      draftSettings: nextDraft,
      history: newHistory,
      future: [],
      lastHistoryPush: newLast,
    });
  },

  /** Template switches always record a discrete undo step */
  setDraftTemplate: (next) => {
    const { draftSettings, draftTemplate, history } = get();
    const t = String(next || "fast-food-modern");
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftTemplate: t,
      lastHistoryPush: Date.now(),
    });
  },

  /**
   * Dot-path update, e.g. "primaryColor", "sections.0.props.title".
   * Re-normalizes after write.
   */
  updateSetting: (path, value) => {
    const p = String(path || "").trim();
    if (!p) return;
    get().patchDraft((s) => setPathValue(s, p, value));
  },

  undo: () => {
    const { history, draftSettings, draftTemplate, future } = get();
    if (!history.length) return false;
    const prev = history[history.length - 1];
    set({
      future: [snapshot(draftSettings, draftTemplate), ...future].slice(0, HISTORY_CAP),
      draftSettings: normalizeMenuSettings(prev.draftSettings),
      draftTemplate: prev.draftTemplate,
      history: history.slice(0, -1),
      lastHistoryPush: Date.now(),
    });
    return true;
  },

  redo: () => {
    const { future, draftSettings, draftTemplate, history } = get();
    if (!future.length) return false;
    const next = future[0];
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      draftSettings: normalizeMenuSettings(next.draftSettings),
      draftTemplate: next.draftTemplate,
      future: future.slice(1),
      lastHistoryPush: Date.now(),
    });
    return true;
  },

  /** For presets / bulk replace without double-normalize issues */
  replaceDraftAndTemplate: (settings, template) => {
    const d = normalizeMenuSettings(settings || {});
    const t = String(template || "fast-food-modern");
    const { draftSettings, draftTemplate, history } = get();
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: d,
      draftTemplate: t,
      lastHistoryPush: Date.now(),
    });
  },

  /* ------------------------------------------------------------------
   * Section actions — each records a discrete history step (no debounce)
   * so undo/redo of structural edits is crisp.
   * ------------------------------------------------------------------ */

  /** Insert a new section at the top. Returns the new section id, or null. */
  addSection: (type) => {
    return get().addSectionAt(type, 0);
  },

  /** Insert a new section at `index`. Returns the new section id, or null. */
  addSectionAt: (type, index) => {
    const t = String(type || "").trim();
    if (!t) return null;
    const { draftSettings, draftTemplate, history } = get();
    const list = Array.isArray(draftSettings.sections) ? draftSettings.sections : [];
    const gate = canAddSection(t, list);
    if (!gate.ok) return null;
    const entry = createSectionEntry(t);
    const at = Math.max(0, Math.min(list.length, Number(index) || 0));
    const nextList = [...list];
    nextList.splice(at, 0, entry);
    const nextDraft = normalizeMenuSettings({ ...draftSettings, sections: nextList });
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: nextDraft,
      lastHistoryPush: Date.now(),
    });
    return entry.id;
  },

  /** Remove a section by id, honoring lock rules. Returns true on success. */
  removeSection: (id) => {
    const { draftSettings, draftTemplate, history } = get();
    const list = Array.isArray(draftSettings.sections) ? draftSettings.sections : [];
    const idx = indexOfSectionId(list, id);
    if (idx < 0) return false;
    if (!canRemoveSection(list[idx], list)) return false;
    const nextList = list.filter((_, i) => i !== idx);
    const nextDraft = normalizeMenuSettings({ ...draftSettings, sections: nextList });
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: nextDraft,
      lastHistoryPush: Date.now(),
    });
    return true;
  },

  /**
   * Duplicate a section by id. Honors uniqueness rules (locked types are
   * never duplicated). Returns the new section id or null.
   */
  duplicateSection: (id) => {
    const { draftSettings, draftTemplate, history } = get();
    const list = Array.isArray(draftSettings.sections) ? draftSettings.sections : [];
    const idx = indexOfSectionId(list, id);
    if (idx < 0) return null;
    const source = list[idx];
    const entry = getSectionTypeEntry(source?.type);
    if (entry && !entry.allowMultiple) return null;
    const next = duplicateSectionEntry(source);
    if (!next) return null;
    const nextList = [...list];
    nextList.splice(idx + 1, 0, next);
    const nextDraft = normalizeMenuSettings({ ...draftSettings, sections: nextList });
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: nextDraft,
      lastHistoryPush: Date.now(),
    });
    return next.id;
  },

  /** Move a section up or down by one slot. */
  moveSection: (id, direction) => {
    const dir = direction === "up" ? -1 : direction === "down" ? 1 : 0;
    if (dir === 0) return false;
    const { draftSettings, draftTemplate, history } = get();
    const list = Array.isArray(draftSettings.sections) ? draftSettings.sections : [];
    const idx = indexOfSectionId(list, id);
    if (idx < 0) return false;
    const target = idx + dir;
    if (target < 0 || target >= list.length) return false;
    const nextList = [...list];
    const [picked] = nextList.splice(idx, 1);
    nextList.splice(target, 0, picked);
    const nextDraft = normalizeMenuSettings({ ...draftSettings, sections: nextList });
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: nextDraft,
      lastHistoryPush: Date.now(),
    });
    return true;
  },

  /** Reorder sections from a full id list (drag-drop drop target). */
  reorderSections: (idList) => {
    if (!Array.isArray(idList) || idList.length === 0) return false;
    const { draftSettings, draftTemplate, history } = get();
    const list = Array.isArray(draftSettings.sections) ? draftSettings.sections : [];
    const byId = new Map(list.map((s) => [String(s?.id || ""), s]));
    const ordered = [];
    for (const rawId of idList) {
      const sec = byId.get(String(rawId));
      if (sec) {
        ordered.push(sec);
        byId.delete(String(rawId));
      }
    }
    for (const remaining of byId.values()) ordered.push(remaining);
    const nextDraft = normalizeMenuSettings({ ...draftSettings, sections: ordered });
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: nextDraft,
      lastHistoryPush: Date.now(),
    });
    return true;
  },

  /** Toggle visibility. If `on` is undefined, flips the current value. */
  toggleSection: (id, on) => {
    const { draftSettings, draftTemplate, history } = get();
    const list = Array.isArray(draftSettings.sections) ? draftSettings.sections : [];
    const idx = indexOfSectionId(list, id);
    if (idx < 0) return false;
    const current = list[idx];
    const enabled = typeof on === "boolean" ? on : current.enabled === false;
    const nextList = [...list];
    nextList[idx] = { ...current, enabled };
    const nextDraft = normalizeMenuSettings({ ...draftSettings, sections: nextList });
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: nextDraft,
      lastHistoryPush: Date.now(),
    });
    return true;
  },

  /** Shallow-merge a patch into a section's `props`. */
  updateSectionProps: (id, patch) => {
    if (!patch || typeof patch !== "object") return false;
    get().patchDraft((s) => {
      const list = Array.isArray(s.sections) ? s.sections : [];
      const idx = indexOfSectionId(list, id);
      if (idx < 0) return s;
      const current = list[idx];
      const nextProps = { ...(current.props || {}), ...patch };
      const nextList = [...list];
      nextList[idx] = { ...current, props: nextProps };
      return { ...s, sections: nextList };
    });
    return true;
  },

  /** Set a custom display label on a section row (UI only — templates ignore it). */
  renameSection: (id, label) => {
    const trimmed = String(label ?? "").trim();
    get().patchDraft((s) => {
      const list = Array.isArray(s.sections) ? s.sections : [];
      const idx = indexOfSectionId(list, id);
      if (idx < 0) return s;
      const current = list[idx];
      const next = { ...current };
      if (trimmed) next.label = trimmed;
      else delete next.label;
      const nextList = [...list];
      nextList[idx] = next;
      return { ...s, sections: nextList };
    });
    return true;
  },
}));

export function selectIsDirty(state) {
  try {
    const sig = buildSaveSignature(state.draftTemplate, state.draftSettings);
    return state.savedSig != null && sig !== state.savedSig;
  } catch {
    return false;
  }
}

export function selectPreviewPayload(state) {
  return {
    template: String(state.draftTemplate || "fast-food-modern"),
    settings: buildPreviewSettings(state.draftSettings),
  };
}
