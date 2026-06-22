"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";
import { APP_LOCALES, normalizeAppLocale } from "../../lib/i18n/localeUtils";
import { normalizeMenuLanguages } from "../../lib/menu/languages";
import {
  compactTranslationsForApi,
  mergeIncomingTranslations,
  translationCoverage,
} from "../../lib/menu/translationsEditor";
import { translateMenuContent } from "../../features/menu/menuTranslate.api";
import { menuApi } from "../../features/menu/menu.api";

const LOCALE_LABEL_KEYS = { en: "lang.en", ar: "lang.ar", ku: "lang.ku" };

function findCatalogRow(list, id) {
  return (list ?? []).find((row) => String(row?.id) === String(id)) ?? null;
}

/**
 * Owner settings panel for menu languages.
 * @param {{ value: object, onChange: (next: object) => void, className?: string, onFullMenuTranslated?: (data: object) => void | Promise<void>, menuId?: string | number, catalog?: { categories?: object[], items?: object[] } }} props
 */
export default function MenuLanguagesSetting({ value, onChange, className, onFullMenuTranslated, menuId, catalog }) {
  const { t } = useI18n();
  const languages = useMemo(() => normalizeMenuLanguages(value), [value]);
  const [translating, setTranslating] = useState(false);
  const [progress, setProgress] = useState(null);
  const [partialErrors, setPartialErrors] = useState([]);
  const pendingSaveRef = useRef({ categories: [], items: [] });

  const coverageSummary = useMemo(() => {
    const primary = languages.primary;
    const enabled = languages.enabled;
    if (enabled.length < 2) return null;
    const cats = catalog?.categories ?? [];
    const items = catalog?.items ?? [];
    let missingCats = 0;
    let missingItems = 0;
    for (const cat of cats) {
      const { missing } = translationCoverage(cat, enabled, primary, ["name"]);
      if (missing.length) missingCats++;
    }
    for (const item of items) {
      const { missing } = translationCoverage(item, enabled, primary);
      if (missing.length) missingItems++;
    }
    return { missingCats, missingItems, totalCats: cats.length, totalItems: items.length };
  }, [catalog, languages.enabled, languages.primary]);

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

  function buildCategoryPayload(source, aiRow) {
    const primary = languages.primary;
    const merged = mergeIncomingTranslations(source?.translations, aiRow?.translations, primary, ["name"]);
    return {
      name: String(source?.name ?? "").trim(),
      translations: compactTranslationsForApi(merged, ["name"]),
    };
  }

  function buildItemPayload(source, aiRow) {
    const primary = languages.primary;
    const merged = mergeIncomingTranslations(source?.translations, aiRow?.translations, primary);
    const categoryId = source?.category_id ?? source?.categoryId;
    return {
      ...(categoryId ? { category_id: Number(categoryId) } : {}),
      name: String(source?.name ?? "").trim(),
      description: source?.description ? String(source.description) : null,
      contents: source?.contents ? String(source.contents) : null,
      translations: compactTranslationsForApi(merged),
      ...(source?.price != null ? { price: Number(source.price) } : {}),
      compare_at_price:
        source?.compare_at_price === null || source?.compare_at_price === undefined || source?.compare_at_price === ""
          ? source?.compareAtPrice === null || source?.compareAtPrice === undefined || source?.compareAtPrice === ""
            ? null
            : Number(source.compareAtPrice)
          : Number(source.compare_at_price),
      image: source?.image ?? source?.imageUrl ?? null,
      available: source?.available !== false,
    };
  }

  async function saveTranslatedRow(type, aiRow, errors) {
    if (!menuId || !aiRow?.id) return false;
    const id = aiRow.id;
    try {
      if (type === "category") {
        const source = findCatalogRow(catalog?.categories, id);
        if (!source) {
          errors.push({ type, id, message: "Category not found in catalog." });
          return false;
        }
        if (!aiRow?.translations) return true;
        await menuApi.updateCategory(menuId, id, buildCategoryPayload(source, aiRow));
        return true;
      }

      const source = findCatalogRow(catalog?.items, id);
      if (!source) {
        errors.push({ type, id, message: "Item not found in catalog." });
        return false;
      }
      if (!aiRow?.translations) return true;
      await menuApi.updateItem(menuId, id, buildItemPayload(source, aiRow));
      return true;
    } catch (err) {
      errors.push({ type, id, message: err?.message || "Failed" });
      return false;
    }
  }

  async function translateFullMenu() {
    const primary = languages.primary;
    const targets = languages.enabled.filter((l) => l !== primary);
    if (!targets.length || !menuId) return;
    setTranslating(true);
    setPartialErrors([]);
    setProgress({ phase: "ai", current: 0, total: 1 });
    const errors = [];
    try {
      const data = await translateMenuContent({
        scope: "full_menu",
        source_locale: primary,
        target_locales: targets,
        categories: catalog?.categories ?? [],
        items: catalog?.items ?? [],
      });
      const catalogCatIds = new Set((catalog?.categories ?? []).map((c) => String(c.id)));
      const catalogItemIds = new Set((catalog?.items ?? []).map((it) => String(it.id)));
      const catRows = (Array.isArray(data?.categories) ? data.categories : []).filter((c) =>
        catalogCatIds.has(String(c.id)),
      );
      const itemRows = (Array.isArray(data?.items) ? data.items : []).filter((it) =>
        catalogItemIds.has(String(it.id)),
      );
      pendingSaveRef.current = { categories: catRows, items: itemRows };
      const total = catRows.length + itemRows.length;
      setProgress({ phase: "save", current: 0, total: Math.max(total, 1) });

      let done = 0;
      for (const cat of catRows) {
        await saveTranslatedRow("category", cat, errors);
        done++;
        setProgress({ phase: "save", current: done, total: Math.max(total, 1) });
      }
      for (const it of itemRows) {
        await saveTranslatedRow("item", it, errors);
        done++;
        setProgress({ phase: "save", current: done, total: Math.max(total, 1) });
      }

      if (!errors.length && onFullMenuTranslated) {
        await onFullMenuTranslated(data);
      }

      setPartialErrors(errors);
    } catch (error) {
      setPartialErrors([{ type: "ai", message: error?.message || "Translation failed" }]);
    } finally {
      setTranslating(false);
      setProgress(null);
    }
  }

  async function retryPartial() {
    if (!partialErrors.length || !menuId) return;
    setTranslating(true);
    const errors = [];
    const failedIds = new Set(
      partialErrors.filter((e) => e.type !== "ai").map((e) => `${e.type}:${e.id}`),
    );

    for (const cat of pendingSaveRef.current.categories) {
      if (!failedIds.has(`category:${cat.id}`)) continue;
      await saveTranslatedRow("category", cat, errors);
    }
    for (const it of pendingSaveRef.current.items) {
      if (!failedIds.has(`item:${it.id}`)) continue;
      await saveTranslatedRow("item", it, errors);
    }

    if (!errors.length && onFullMenuTranslated) {
      await onFullMenuTranslated(pendingSaveRef.current);
    }
    setPartialErrors(errors);
    setTranslating(false);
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

      {coverageSummary && languages.enabled.length > 1 ? (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-xs text-amber-900">
          {coverageSummary.missingCats > 0 || coverageSummary.missingItems > 0
            ? t("menuLanguages.coverageMissing", {
                cats: coverageSummary.missingCats,
                items: coverageSummary.missingItems,
              })
            : t("menuLanguages.coverageComplete")}
        </div>
      ) : null}

      {onFullMenuTranslated && menuId ? (
        <div className="space-y-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            loading={translating}
            disabled={translating || languages.enabled.length < 2}
            onClick={translateFullMenu}
          >
            {translating ? t("menuLanguages.translating") : t("menuLanguages.translateAi")}
          </Button>
          {progress ? (
            <div className="text-xs text-zinc-600">
              {progress.phase === "ai"
                ? t("menuLanguages.progressAi")
                : t("menuLanguages.progressSave", {
                    current: progress.current,
                    total: progress.total,
                  })}
            </div>
          ) : null}
          {partialErrors.length ? (
            <div className="space-y-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              <div>{t("menuLanguages.partialFail", { count: partialErrors.length })}</div>
              <ul className="list-disc space-y-1 ps-4">
                {partialErrors.slice(0, 5).map((err) => (
                  <li key={`${err.type}-${err.id ?? "ai"}`}>
                    {err.type === "category"
                      ? `${t("cat.name")} #${err.id}`
                      : err.type === "item"
                        ? `${t("common.item")} #${err.id}`
                        : t("menuLanguages.translating")}
                    {err.message ? `: ${err.message}` : ""}
                  </li>
                ))}
              </ul>
              {partialErrors.some((e) => e.type !== "ai") ? (
                <Button type="button" size="sm" variant="secondary" disabled={translating} onClick={retryPartial}>
                  {t("menuLanguages.retryFailed")}
                </Button>
              ) : null}
            </div>
          ) : null}
          <p className="text-[11px] text-zinc-500">{t("menuLanguages.saveReminder")}</p>
        </div>
      ) : null}
    </div>
  );
}
