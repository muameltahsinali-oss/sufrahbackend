"use client";

import { useCallback } from "react";
import { useLocaleStore } from "../../store/localeStore";
import { STR } from "./dictionaries";

/**
 * @param {string} key
 * @param {Record<string, string | number>} [vars]
 */
export function useI18n() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);

  const t = useCallback(
    (key, vars) => {
      const row = STR[key];
      let out = row ? row[locale] || row.en || key : key;
      if (vars && typeof out === "string") {
        for (const [k, v] of Object.entries(vars)) {
          out = out.replaceAll(`{${k}}`, String(v));
        }
      }
      return out;
    },
    [locale],
  );

  const dir = locale === "ar" ? "rtl" : "ltr";
  const isAr = locale === "ar";

  return { t, locale, setLocale, dir, isAr };
}
