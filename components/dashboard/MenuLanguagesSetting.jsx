"use client";

import Link from "next/link";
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
  entityNeedsTranslation,
} from "../../lib/menu/translationsEditor";
import { translateMenuContent } from "../../features/menu/menuTranslate.api";
import { menuApi } from "../../features/menu/menu.api";
import { normalizeOptionGroupsForApi } from "../../lib/menu/optionGroups";
import TranslationReviewModal from "./TranslationReviewModal";

const LOCALE_LABEL_KEYS = { en: "lang.en", ar: "lang.ar", ku: "lang.ku" };

function findCatalogRow(list, id) {
  return (list ?? []).find((row) => String(row?.id) === String(id)) ?? null;
}

function rowLabel(type, id, catalog) {
  if (type === "category") {
    return findCatalogRow(catalog?.categories, id)?.name ?? `#${id}`;
  }
  if (type === "item") {
    return findCatalogRow(catalog?.items, id)?.name ?? `#${id}`;
  }
  return "";
}

/**
 * Owner settings panel for menu languages.
 * @param {{ value: object, onChange: (next: object) => void, className?: string, onFullMenuTranslated?: (data: object) => void | Promise<void>, menuId?: string | number, catalog?: { categories?: object[], items?: object[] }, editorBasePath?: string }} props
 */
export default function MenuLanguagesSetting({
  value,
  onChange,
  className,
  onFullMenuTranslated,
  menuId,
  catalog,
  editorBasePath = "/dashboard/menu/editor",
}) {
  const { t } = useI18n();
  const languages = useMemo(() => normalizeMenuLanguages(value), [value]);
  const [translating, setTranslating] = useState(false);
  const [progress, setProgress] = useState(null);
  const [partialErrors, setPartialErrors] = useState([]);
  const [translateMode, setTranslateMode] = useState("missing");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewPayload, setReviewPayload] = useState({ categories: [], items: [], targetLocales: [] });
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

  const missingEntries = useMemo(() => {
    const primary = languages.primary;
    const enabled = languages.enabled;
    if (enabled.length < 2) return [];
    const out = [];
    for (const cat of catalog?.categories ?? []) {
      if (entityNeedsTranslation(cat, enabled, primary, ["name"])) {
        out.push({ type: "category", id: cat.id, name: cat.name });
      }
    }
    for (const item of catalog?.items ?? []) {
      if (entityNeedsTranslation(item, enabled, primary)) {
        out.push({ type: "item", id: item.id, name: item.name });
      }
    }
    return out.slice(0, 10);
  }, [catalog, languages.enabled, languages.primary]);

  function patch(patch) {
    onChange(normalizeMenuLanguages({ ...languages, ...patch }));
  }

  function toggleEnabled(loc) {
    const normalized = normalizeAppLocale(loc);
    const set = new Set(languages.enabled.map(normalizeAppLocale));
    if (set.has(normalized)) {
      if (set.size <= 1) return;
      set.delete(normalized);
    } else {
      set.add(normalized);
    }
    const enabled = APP_LOCALES.filter((l) => set.has(l));
    let primary = normalizeAppLocale(languages.primary);
    let defaultLocale = normalizeAppLocale(languages.default);
    if (!enabled.includes(primary)) primary = enabled[0];
    if (!enabled.includes(defaultLocale)) defaultLocale = enabled[0];
    const showSwitcher = enabled.length > 1 ? languages.showSwitcher : false;
    patch({ enabled, primary, default: defaultLocale, showSwitcher });
  }

  function keepPrimaryLanguageOnly() {
    const keep = normalizeAppLocale(languages.primary);
    patch({
      enabled: [keep],
      primary: keep,
      default: keep,
      showSwitcher: false,
    });
  }

  function filterForTranslateMode(rows, type) {
    if (translateMode !== "missing") return rows;
    const primary = languages.primary;
    const enabled = languages.enabled;
    const fields = type === "category" ? ["name"] : undefined;
    return rows.filter((row) => {
      const source = findCatalogRow(type === "category" ? catalog?.categories : catalog?.items, row.id);
      if (!source) return true;
      return entityNeedsTranslation(source, enabled, primary, fields);
    });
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

  async function saveTranslatedRow(type, aiRow, errors, onProgress) {
    if (!menuId || !aiRow?.id) return false;
    const id = aiRow.id;
    const label = rowLabel(type, id, catalog);
    try {
      if (type === "category") {
        const source = findCatalogRow(catalog?.categories, id);
        if (!source) {
          errors.push({ type, id, name: label, message: "Category not found in catalog." });
          return false;
        }
        if (!aiRow?.translations) return true;
        await menuApi.updateCategory(menuId, id, buildCategoryPayload(source, aiRow));
        onProgress?.(label);
        return true;
      }

      const source = findCatalogRow(catalog?.items, id);
      if (!source) {
        errors.push({ type, id, name: label, message: "Item not found in catalog." });
        return false;
      }
      if (!aiRow?.translations) return true;
      await menuApi.updateItem(menuId, id, buildItemPayload(source, aiRow));
      onProgress?.(label);
      return true;
    } catch (err) {
      errors.push({ type, id, name: label, message: err?.message || "Failed" });
      return false;
    }
  }

  async function saveOptionGroupsForItems(itemRows, errors, onProgress) {
    if (!menuId) return;
    const primary = languages.primary;
    const targets = languages.enabled.filter((l) => l !== primary);
    if (!targets.length) return;

    for (const aiRow of itemRows) {
      const source = findCatalogRow(catalog?.items, aiRow.id);
      const groups = source?.option_groups ?? source?.optionGroups;
      if (!Array.isArray(groups) || !groups.length) continue;
      try {
        const ogData = await translateMenuContent({
          scope: "option_groups",
          source_locale: primary,
          target_locales: targets,
          option_groups: groups,
        });
        const aiGroups = ogData?.option_groups;
        if (!Array.isArray(aiGroups) || !aiGroups.length) continue;
        const mergedGroups = groups.map((group, gi) => {
          const row = aiGroups.find((r) => Number(r.index) === gi) ?? aiGroups[gi];
          if (!row) return group;
          let next = { ...group };
          if (row.translations) {
            next.translations = { ...(group.translations || {}) };
            for (const [loc, bucket] of Object.entries(row.translations)) {
              if (bucket?.name) next.translations[loc] = { ...(next.translations[loc] || {}), name: bucket.name };
            }
          }
          const opts = Array.isArray(group.options) ? group.options : [];
          const aiOpts = Array.isArray(row.options) ? row.options : [];
          next.options = opts.map((opt, oi) => {
            const oRow = aiOpts.find((r) => Number(r.index) === oi) ?? aiOpts[oi];
            if (!oRow?.translations) return opt;
            const ot = { ...(opt.translations || {}) };
            for (const [loc, bucket] of Object.entries(oRow.translations)) {
              if (bucket?.name) ot[loc] = { ...(ot[loc] || {}), name: bucket.name };
            }
            return { ...opt, translations: ot };
          });
          return next;
        });
        await menuApi.updateItem(menuId, aiRow.id, {
          ...buildItemPayload(source, aiRow),
          option_groups: normalizeOptionGroupsForApi(mergedGroups),
        });
        onProgress?.(`${source?.name ?? aiRow.id}`);
      } catch (err) {
        errors.push({
          type: "item",
          id: aiRow.id,
          name: source?.name ?? `#${aiRow.id}`,
          message: err?.message || "Option groups translation failed",
        });
      }
    }
  }

  async function persistTranslationRows(catRows, itemRows) {
    const errors = [];
    const total = catRows.length + itemRows.length;
    setProgress({ phase: "save", current: 0, total: Math.max(total, 1), label: "" });
    let done = 0;

    const onProgress = (label) => {
      done++;
      setProgress({ phase: "save", current: done, total: Math.max(total, 1), label });
    };

    for (const cat of catRows) {
      await saveTranslatedRow("category", cat, errors, onProgress);
    }
    for (const it of itemRows) {
      await saveTranslatedRow("item", it, errors, onProgress);
    }

    if (itemRows.length) {
      await saveOptionGroupsForItems(itemRows, errors, onProgress);
    }

    pendingSaveRef.current = { categories: catRows, items: itemRows };

    if (!errors.length && onFullMenuTranslated) {
      await onFullMenuTranslated(pendingSaveRef.current);
    }

    setPartialErrors(errors);
    setTranslating(false);
    setProgress(null);
  }

  async function translateFullMenu() {
    const primary = languages.primary;
    const targets = languages.enabled.filter((l) => l !== primary);
    if (!targets.length || !menuId) return;
    setTranslating(true);
    setPartialErrors([]);
    setProgress({ phase: "ai", current: 0, total: 1, label: "" });
    try {
      const catsIn =
        translateMode === "missing"
          ? (catalog?.categories ?? []).filter((c) => entityNeedsTranslation(c, languages.enabled, primary, ["name"]))
          : (catalog?.categories ?? []);
      const itemsIn =
        translateMode === "missing"
          ? (catalog?.items ?? []).filter((it) => entityNeedsTranslation(it, languages.enabled, primary))
          : (catalog?.items ?? []);

      const data = await translateMenuContent({
        scope: "full_menu",
        source_locale: primary,
        target_locales: targets,
        categories: catsIn,
        items: itemsIn,
      });
      const catalogCatIds = new Set(catsIn.map((c) => String(c.id)));
      const catalogItemIds = new Set(itemsIn.map((it) => String(it.id)));
      const catRows = filterForTranslateMode(
        (Array.isArray(data?.categories) ? data.categories : []).filter((c) => catalogCatIds.has(String(c.id))),
        "category",
      );
      const itemRows = filterForTranslateMode(
        (Array.isArray(data?.items) ? data.items : []).filter((it) => catalogItemIds.has(String(it.id))),
        "item",
      );

      setReviewPayload({ categories: catRows, items: itemRows, targetLocales: targets });
      setReviewOpen(true);
      setTranslating(false);
      setProgress(null);
    } catch (error) {
      setPartialErrors([{ type: "ai", message: error?.message || "Translation failed" }]);
      setTranslating(false);
      setProgress(null);
    }
  }

  async function handleReviewConfirm({ categories: catRows, items: itemRows }) {
    setReviewOpen(false);
    setTranslating(true);
    await persistTranslationRows(catRows, itemRows);
  }

  async function retryPartial() {
    if (!partialErrors.length || !menuId) return;
    setTranslating(true);
    const errors = [];
    const failedIds = new Set(
      partialErrors.filter((e) => e.type !== "ai").map((e) => `${e.type}:${e.id}`),
    );
    let done = 0;
    const total =
      pendingSaveRef.current.categories.filter((c) => failedIds.has(`category:${c.id}`)).length +
      pendingSaveRef.current.items.filter((it) => failedIds.has(`item:${it.id}`)).length;

    const onProgress = (label) => {
      done++;
      setProgress({ phase: "save", current: done, total: Math.max(total, 1), label });
    };

    for (const cat of pendingSaveRef.current.categories) {
      if (!failedIds.has(`category:${cat.id}`)) continue;
      await saveTranslatedRow("category", cat, errors, onProgress);
    }
    for (const it of pendingSaveRef.current.items) {
      if (!failedIds.has(`item:${it.id}`)) continue;
      await saveTranslatedRow("item", it, errors, onProgress);
    }

    if (!errors.length && onFullMenuTranslated) {
      await onFullMenuTranslated(pendingSaveRef.current);
    }
    setPartialErrors(errors);
    setTranslating(false);
    setProgress(null);
  }

  return (
    <div className={cn("space-y-4 rounded-2xl border border-zinc-200/70 bg-white p-4", className)}>
      <div>
        <div className="text-sm font-semibold text-zinc-900">{t("menuLanguages.title")}</div>
        <div className="mt-1 text-xs leading-relaxed text-zinc-500">{t("menuLanguages.subtitle")}</div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-zinc-700">{t("menuLanguages.enabled")}</div>
        <p className="mb-2 text-[11px] leading-relaxed text-zinc-500">{t("menuLanguages.toggleHint")}</p>
        <div className="flex flex-wrap gap-2">
          {APP_LOCALES.map((loc) => {
            const on = languages.enabled.map(normalizeAppLocale).includes(loc);
            const isLast = on && languages.enabled.length <= 1;
            return (
              <button
                key={loc}
                type="button"
                aria-pressed={on}
                disabled={isLast}
                title={isLast ? t("menuLanguages.toggleHint") : on ? t("menuLanguages.toggleHint") : undefined}
                onClick={() => toggleEnabled(loc)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  on
                    ? "bg-zinc-900 text-white hover:bg-zinc-800"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
                  isLast && "cursor-not-allowed opacity-90",
                )}
              >
                {on ? (
                  <span className="text-[10px] opacity-80" aria-hidden="true">
                    ✓
                  </span>
                ) : null}
                {t(LOCALE_LABEL_KEYS[loc])}
              </button>
            );
          })}
        </div>
        {languages.enabled.length > 1 ? (
          <div className="mt-2">
            <Button type="button" size="sm" variant="ghost" onClick={keepPrimaryLanguageOnly}>
              {t("menuLanguages.keepPrimaryOnly", { locale: t(LOCALE_LABEL_KEYS[languages.primary]) })}
            </Button>
          </div>
        ) : null}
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
          <p className="text-[11px] leading-relaxed text-zinc-500">{t("menuLanguages.defaultHint")}</p>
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
          <p className="text-[11px] leading-relaxed text-zinc-500">{t("menuLanguages.primaryHint")}</p>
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
        <div className="space-y-2">
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-xs text-amber-900">
            {coverageSummary.missingCats > 0 || coverageSummary.missingItems > 0
              ? t("menuLanguages.coverageMissing", {
                  cats: coverageSummary.missingCats,
                  items: coverageSummary.missingItems,
                })
              : t("menuLanguages.coverageComplete")}
          </div>
          {missingEntries.length > 0 ? (
            <ul className="space-y-1 text-xs text-zinc-700">
              {missingEntries.map((entry) => (
                <li key={`${entry.type}-${entry.id}`} className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200/70 bg-zinc-50/80 px-2 py-1.5">
                  <span className="min-w-0 truncate">
                    <span className="font-medium text-zinc-500">{entry.type === "category" ? t("cat.name") : t("common.item")}:</span>{" "}
                    {entry.name}
                  </span>
                  {entry.type === "item" ? (
                    <Link
                      href={`${editorBasePath}?editItem=${entry.id}`}
                      className="shrink-0 font-semibold text-zinc-900 underline-offset-2 hover:underline"
                    >
                      {t("menuLanguages.coverageOpenEditor")}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {onFullMenuTranslated && menuId ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs">
              <input
                type="radio"
                name="translate-mode"
                checked={translateMode === "all"}
                onChange={() => setTranslateMode("all")}
              />
              {t("menuLanguages.translateModeAll")}
            </label>
            <label className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs">
              <input
                type="radio"
                name="translate-mode"
                checked={translateMode === "missing"}
                onChange={() => setTranslateMode("missing")}
              />
              {t("menuLanguages.translateModeMissing")}
            </label>
          </div>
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
                : progress.label
                  ? t("menuLanguages.progressSaveNamed", {
                      name: progress.label,
                      current: progress.current,
                      total: progress.total,
                    })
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
                      ? `${t("cat.name")}: ${err.name ?? `#${err.id}`}`
                      : err.type === "item"
                        ? `${t("common.item")}: ${err.name ?? `#${err.id}`}`
                        : t("menuLanguages.aiError")}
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

      <TranslationReviewModal
        open={reviewOpen}
        onClose={() => {
          if (translating) return;
          setReviewOpen(false);
        }}
        categories={reviewPayload.categories}
        items={reviewPayload.items}
        catalog={catalog}
        targetLocales={reviewPayload.targetLocales}
        onConfirm={handleReviewConfirm}
        busy={translating}
      />
    </div>
  );
}
