import { create } from "zustand";

let idSeq = 1;

export const useToastStore = create((set, get) => ({
  toasts: [],
  push: (t) => {
    const toast = {
      id: idSeq++,
      title: t?.title || "",
      message: t?.message || "",
      variant: t?.variant || "default", // default | success | danger
      timeoutMs: typeof t?.timeoutMs === "number" ? t.timeoutMs : 2600,
    };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    if (toast.timeoutMs > 0 && typeof window !== "undefined") {
      window.setTimeout(() => get().dismiss(toast.id), toast.timeoutMs);
    }
    return toast.id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clear: () => set({ toasts: [] }),
}));

