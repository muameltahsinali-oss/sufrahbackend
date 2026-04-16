import { create } from "zustand";
import { normalizeMenuSettings } from "../../lib/menuSettings";
import { buildPreviewSettings, buildSaveSignature } from "./buildPreviewSettings";
import { setPathValue } from "./setPathValue";

const HISTORY_CAP = 32;

function snapshot(settings, template) {
  return {
    draftSettings: JSON.parse(JSON.stringify(settings)),
    draftTemplate: String(template || "modern"),
  };
}

/**
 * Visual editor state: draft vs saved, undo/redo, path updates.
 * Page-level UI (mode, device, zoom) stays in the editor route component.
 */
export const useEditorStore = create((set, get) => ({
  draftSettings: normalizeMenuSettings({}),
  draftTemplate: "modern",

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
    const t = String(template || "modern");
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
    const t = String(draftTemplate || "modern");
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
      draftTemplate: String(savedTemplate || "modern"),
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
    const t = String(next || "modern");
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
    const t = String(template || "modern");
    const { draftSettings, draftTemplate, history } = get();
    set({
      history: [...history.slice(-(HISTORY_CAP - 1)), snapshot(draftSettings, draftTemplate)],
      future: [],
      draftSettings: d,
      draftTemplate: t,
      lastHistoryPush: Date.now(),
    });
  },
}));

export function selectIsDirty(state) {
  const sig = buildSaveSignature(state.draftTemplate, state.draftSettings);
  return state.savedSig != null && sig !== state.savedSig;
}

export function selectPreviewPayload(state) {
  return {
    template: String(state.draftTemplate || "modern"),
    settings: buildPreviewSettings(state.draftSettings),
  };
}
