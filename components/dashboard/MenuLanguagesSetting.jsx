"use client";

import { useMemo, useState } from "react";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";
import { APP_LOCALES, normalizeAppLocale } from "../../lib/i18n/localeUtils";
import { normalizeMenuLanguages } from "../../lib/menu/languages";
import { translateMenuContent } from "../../features/menu/menuTranslate.api";

const LOCALE_LABEL_KEYS = { en: "lang.en", ar: "lang.ar", ku: "lang.ku" };

/**
 * Owner settings panel for menu languages.
 * @param {{ value: object, onChange: (next: object) => void, className?: string, onFullMenuTranslated?: (data: object) => void | Promise<void>, menuId?: string | number, catalog?: { categories?: object[], items?: object[] } }} props
 */
export default function MenuLanguagesSetting({ value, onChange, className, onFullMenuTranslated, menuId, catalog }) {
  const { t } = useI18n();
  const languages = useMemo(() => normalizeMenuLanguages(value), [value]);
  const [translating, setTranslating] = useState(false);

  function patch(patch) {
    onChange(normalizeMenuLanguages({ ...languages, ...patch }));
  }

  function toggleEnabled(loc) {
    const normalized = normalizeAppLocale(loc);
    const set = new Set(languages.enabled);
    if (set.has(normalized)) {
      if (set.size <= 1) return;
      set.delete(normalized);
    } else {
      set.add(normalized);
    }
    const enabled = APP_LOCALES.filter((l) => set.has(l));
    let primary = languages.primary;
    let defaultLocale = languages.default;
    if (!enabled.includes(primary)) primary = enabled[0];
    if (!enabled.includes(defaultLocale)) defaultLocale = enabled[0];
    patch({ enabled, primary, default: defaultLocale });
  }

  async function translateFullMenu() {
    const primary = languages.primary;
    const targets = languages.enabled.filter((l) => l !== primary);
    if (!targets.length || !menuId) return;
    setTranslating(true);
    try {
      const data = await translateMenuContent({
        scope: "full_menu",
        source_locale: primary,
        target_locales: targets,
        categories: catalog?.categories ?? [],
        items: catalog?.items ?? [],
      });
      await onFullMenuTranslated?.(data);
    } finally {
      setTranslating(false);
    }
  }

  return (
    <div className={cn("space-y-4 rounded-2xl border border-zinc-200/70 bg-white p-4", className)}>
      <div>
        <div className="text-sm font-semibold text-zinc-900">{t("menuLanguages.title")}</div>
        <div className="mt-1 text-xs leading-relaxed text-zinc-500">{t("menuLanguages.subtitle")}</div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-zinc-700">{t("menuLanguages.enabled")}</div>
        <div className="flex flex-wrap gap-2">
          {APP_LOCALES.map((loc) => {
            const on = languages.enabled.includes(loc);
            return (
              <button
                key={loc}
                type="button"
                onClick={() => toggleEnabled(loc)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  on ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
                )}
              >
                {t(LOCALE_LABEL_KEYS[loc])}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="block text-xs font-medium text-zinc-700">{t("menuLanguages.default")}</span>
          <select
            value={languages.default}
            onChange={(e) => patch({ default: e.target.value })}
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm"
          >
            {languages.enabled.map((loc) => (
              <option key={loc} value={loc}>
                {t(LOCALE_LABEL_KEYS[loc])}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-medium text-zinc-700">{t("menuLanguages.primary")}</span>
          <select
            value={languages.primary}
            onChange={(e) => patch({ primary: e.target.value })}
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm"
          >
            {languages.enabled.map((loc) => (
              <option key={loc} value={loc}>
                {t(LOCALE_LABEL_KEYS[loc])}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex items-center gap-2 text-xs text-zinc-700">
        <input
          type="checkbox"
          checked={Boolean(languages.showSwitcher)}
          onChange={(e) => patch({ showSwitcher: e.target.checked })}
        />
        {t("menuLanguages.showSwitcher")}
      </label>

      {onFullMenuTranslated && menuId ? (
        <Button type="button" size="sm" variant="secondary" loading={translating} disabled={translating || languages.enabled.length < 2} onClick={translateFullMenu}>
          {translating ? t("menuLanguages.translating") : t("menuLanguages.translateAi")}
        </Button>
      ) : null}
    </div>
  );
}
