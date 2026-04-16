import { create } from "zustand";

const INITIAL_STATE = {
  menuId: null,
  connectionState: "connecting", // connecting | live | fallback | reconnecting
  lastEventAt: 0,
  lastSyncAt: 0,
  fallbackReason: "",
};

export const useRealtimeStore = create((set) => ({
  ...INITIAL_STATE,

  reset: (menuId = null) =>
    set({
      ...INITIAL_STATE,
      menuId,
    }),

  setConnectionState: (connectionState, patch = {}) =>
    set((state) => ({
      ...state,
      connectionState,
      ...patch,
    })),

  markEvent: (timestamp = Date.now()) =>
    set({
      lastEventAt: timestamp,
    }),

  markSync: (timestamp = Date.now()) =>
    set({
      lastSyncAt: timestamp,
    }),
}));

