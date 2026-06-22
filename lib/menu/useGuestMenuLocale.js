"use client";

import { useEffect, useMemo } from "react";
import { useLocaleStore } from "../../store/localeStore";
import { normalizeAppLocale } from "../i18n/localeUtils";
import { isLocaleEnabled, normalizeMenuLanguages } from "./languages";
import { readMenuLocale, writeMenuLocale } from "./menuLocaleStorage";

/**
 * Keep guest menu locale aligned with menu language settings (enabled/default/stored).
 * @param {string | number | undefined} menuId
 * @param {unknown} languages
 */
export function useGuestMenuLocale(menuId, languages) {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const normalized = useMemo(() => normalizeMenuLanguages(languages), [languages]);
  const enabledKey = useMemo(() => normalized.enabled.join(","), [normalized.enabled]);

  useEffect(() => {
    if (!menuId) return;
    const active = normalizeAppLocale(locale);
    if (isLocaleEnabled(normalized, active)) return;
    const stored = readMenuLocale(menuId);
    const defaultLocale = normalizeAppLocale(normalized.default ?? "ar");
    const next = stored && isLocaleEnabled(normalized, stored) ? stored : defaultLocale;
    if (isLocaleEnabled(normalized, next)) setLocale(next);
  }, [menuId, normalized, enabledKey, locale, setLocale]);

  useEffect(() => {
    if (!menuId || !isLocaleEnabled(normalized, locale)) return;
    writeMenuLocale(menuId, locale);
  }, [menuId, locale, normalized, enabledKey]);
}
