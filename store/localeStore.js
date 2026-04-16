import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * App UI locale (owner dashboard + marketing). Public menus inherit formatting via this store on the client.
 */
export const useLocaleStore = create(
  persist(
    (set) => ({
      /** @type {'en' | 'ar'} */
      locale: "en",
      /** @param {'en' | 'ar'} locale */
      setLocale: (locale) => set({ locale: locale === "ar" ? "ar" : "en" }),
    }),
    { name: "safrah_locale_v1" },
  ),
);
