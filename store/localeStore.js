import { create } from "zustand";
import { persist } from "zustand/middleware";
import { normalizeAppLocale } from "../lib/i18n/localeUtils.js";

/**
 * App UI locale (owner dashboard + marketing + public menus).
 */
export const useLocaleStore = create(
  persist(
    (set) => ({
      /** @type {'en' | 'ar' | 'ku'} */
      locale: "en",
      /** @param {'en' | 'ar' | 'ku'} locale */
      setLocale: (locale) => set({ locale: normalizeAppLocale(locale) }),
    }),
    { name: "safrah_locale_v1" },
  ),
);
