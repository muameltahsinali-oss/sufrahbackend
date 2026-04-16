import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Selected template for onboarding / template picker flows.
 * Persisted so "Continue" survives navigation to Create Menu.
 */
export const useTemplateSelectionStore = create(
  persist(
    (set) => ({
      /** @type {string | null} */
      selectedTemplateId: null,
      /** @param {string | null} id */
      setSelectedTemplateId: (id) => set({ selectedTemplateId: id }),
      clearSelection: () => set({ selectedTemplateId: null }),
    }),
    { name: "safrah_template_selection_v1" },
  ),
);
