import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Platform admin UX: Task Mode focuses the UI on critical operational items.
 */
export const useAdminUxStore = create(
  persist(
    (set) => ({
      taskMode: false,
      setTaskMode: (value) => set({ taskMode: Boolean(value) }),
      toggleTaskMode: () => set((s) => ({ taskMode: !s.taskMode })),
    }),
    { name: "safrah_admin_ux_v1" },
  ),
);
