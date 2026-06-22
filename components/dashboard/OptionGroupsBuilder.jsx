"use client";

import { useState } from "react";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { PRICING_MODES } from "../../lib/menu/optionPricing.js";

function mkOption(index = 0) {
  return {
    id: null,
    name: "",
    value: "",
    price_delta: 0,
    available: true,
    sort_order: index,
  };
}

function mkGroup(index = 0, overrides = {}) {
  return {
    id: null,
    name: "",
    kind: "option",
    pricing_mode: PRICING_MODES.ADDON,
    preference_key: "",
    preference_input_type: "single",
    preference_max_length: 250,
    required: false,
    min_select: 0,
    max_select: 1,
    sort_order: index,
    options: [mkOption(0)],
    ...overrides,
  };
}

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={cn(
        "h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-zinc-300",
        className,
      )}
    />
  );
}

function groupTypeLabel(group, t) {
  if ((group.kind ?? "option") === "preference") return t("optionBuilder.typePreference");
  if (group.pricing_mode === PRICING_MODES.VARIANT) return t("optionBuilder.typeVariant");
  return t("optionBuilder.typeAddon");
}

import {
  readNameTranslation,
  patchNameTranslation,
  syncPrimaryNameIntoTranslations,
} from "../../lib/menu/translationsEditor";

function patchLocalizedName(entity, locale, primaryLocale, name) {
  const loc = String(locale || "ar");
  const primary = String(primaryLocale || "ar");
  const translations = patchNameTranslation(entity?.translations, loc, name);
  const next = { ...entity, translations };
  if (loc === primary) next.name = String(name ?? "").trim();
  return next;
}

function readLocalizedName(entity, locale, primaryLocale) {
  const loc = String(locale || "ar");
  const primary = String(primaryLocale || "ar");
  const fallback = loc === primary ? String(entity?.name ?? "") : "";
  return readNameTranslation(entity?.translations, loc, fallback);
}

export default function OptionGroupsBuilder({
  value,
  onChange,
  basePrice = 0,
  contentLocale,
  primaryLocale = "ar",
  enabledLocales,
  onTranslateGroup,
}) {
  const { t } = useI18n();
  const groups = Array.isArray(value) ? value : [];
  const [advancedOpen, setAdvancedOpen] = useState(() => new Set());
  const [translatingGroup, setTranslatingGroup] = useState(null);
  const multiLocale = Array.isArray(enabledLocales) && enabledLocales.length > 1;
  const activeLocale = contentLocale || primaryLocale;

  function patchGroupLocalized(groupIndex, name) {
    const group = groups[groupIndex];
    if (!group) return;
    patchGroup(groupIndex, patchLocalizedName(group, activeLocale, primaryLocale, name));
  }

  function patchOptionLocalized(groupIndex, optionIndex, name) {
    const option = groups[groupIndex]?.options?.[optionIndex];
    if (!option) return;
    patchOption(groupIndex, optionIndex, patchLocalizedName(option, activeLocale, primaryLocale, name));
  }

  function patchGroup(groupIndex, patch) {
    onChange(groups.map((group, idx) => (idx === groupIndex ? { ...group, ...patch } : group)));
  }

  function removeGroup(groupIndex) {
    onChange(groups.filter((_, idx) => idx !== groupIndex).map((group, idx) => ({ ...group, sort_order: idx })));
  }

  function toggleAdvanced(groupIndex) {
    setAdvancedOpen((prev) => {
      const next = new Set(prev);
      const key = String(groupIndex);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function addVariantGroup() {
    const resolvedBase = Number(basePrice) || 0;
    onChange([
      ...groups,
      mkGroup(groups.length, {
        name: t("optionBuilder.presetSizeName"),
        kind: "option",
        pricing_mode: PRICING_MODES.VARIANT,
        required: true,
        min_select: 1,
        max_select: 1,
        options: [
          { ...mkOption(0), name: t("optionBuilder.presetSmall"), price_delta: resolvedBase },
          { ...mkOption(1), name: t("optionBuilder.presetLarge"), price_delta: resolvedBase > 0 ? Math.round(resolvedBase * 1.25) : 0 },
        ],
      }),
    ]);
  }

  function addAddonGroup() {
    onChange([
      ...groups,
      mkGroup(groups.length, {
        name: t("optionBuilder.presetAddonsName"),
        kind: "option",
        pricing_mode: PRICING_MODES.ADDON,
        required: false,
        min_select: 0,
        max_select: 3,
        options: [{ ...mkOption(0), name: t("optionBuilder.presetAddonExample"), price_delta: 0 }],
      }),
    ]);
  }

  function addPreferenceGroup() {
    onChange([
      ...groups,
      mkGroup(groups.length, {
        name: t("optionBuilder.presetPreferenceName"),
        kind: "preference",
        pricing_mode: null,
        preference_input_type: "single",
        required: false,
        min_select: 0,
        max_select: 1,
        options: [{ ...mkOption(0), name: t("optionBuilder.presetPreferenceChoice") }],
      }),
    ]);
  }

  function addOption(groupIndex) {
    onChange(
      groups.map((group, idx) => {
        if (idx !== groupIndex) return group;
        const options = Array.isArray(group.options) ? group.options : [];
        const isVariant = group.pricing_mode === PRICING_MODES.VARIANT;
        const nextPrice = isVariant ? Number(basePrice) || 0 : 0;
        return { ...group, options: [...options, { ...mkOption(options.length), price_delta: nextPrice }] };
      }),
    );
  }

  function removeOption(groupIndex, optionIndex) {
    onChange(
      groups.map((group, idx) => {
        if (idx !== groupIndex) return group;
        const nextOptions = (group.options ?? [])
          .filter((_, idx2) => idx2 !== optionIndex)
          .map((option, idx2) => ({ ...option, sort_order: idx2 }));
        return { ...group, options: nextOptions.length ? nextOptions : [mkOption(0)] };
      }),
    );
  }

  function patchOption(groupIndex, optionIndex, patch) {
    onChange(
      groups.map((group, idx) => {
        if (idx !== groupIndex) return group;
        return {
          ...group,
          options: (group.options ?? []).map((option, idx2) => (idx2 === optionIndex ? { ...option, ...patch } : option)),
        };
      }),
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200/70 bg-white p-4">
      <div>
        <div className="text-sm font-semibold text-zinc-900">{t("optionBuilder.title")}</div>
        <div className="mt-1 text-xs leading-relaxed text-zinc-500">{t("optionBuilder.subtitle")}</div>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/80 px-4 py-6 text-center">
          <div className="text-sm font-medium text-zinc-700">{t("optionBuilder.emptyTitle")}</div>
          <div className="mt-1 text-xs text-zinc-500">{t("optionBuilder.emptyHint")}</div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button type="button" size="sm" onClick={addVariantGroup}>
              {t("optionBuilder.addVariant")}
            </Button>
            <Button type="button" size="sm" variant="secondary" onClick={addAddonGroup}>
              {t("optionBuilder.addAddon")}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={addPreferenceGroup}>
              {t("optionBuilder.addPreference")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={addVariantGroup}>
            {t("optionBuilder.addVariant")}
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={addAddonGroup}>
            {t("optionBuilder.addAddon")}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={addPreferenceGroup}>
            {t("optionBuilder.addPreference")}
          </Button>
        </div>
      )}

      {groups.map((group, groupIndex) => {
        const kind = group.kind ?? "option";
        const isPreference = kind === "preference";
        const isVariant = !isPreference && group.pricing_mode === PRICING_MODES.VARIANT;
        const preferenceInput = group.preference_input_type ?? "single";
        const isTextPreference = isPreference && preferenceInput === "text";
        const showAdvanced = advancedOpen.has(String(groupIndex));

        return (
          <div key={`${group.id ?? "new"}-${groupIndex}`} className="space-y-3 rounded-xl border border-zinc-200/70 bg-zinc-50/40 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-2">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 ring-1 ring-zinc-200">
                  {groupTypeLabel(group, t)}
                </span>
                <Input
                  value={readLocalizedName(group, activeLocale, primaryLocale)}
                  onChange={(e) =>
                    multiLocale
                      ? patchGroupLocalized(groupIndex, e.target.value)
                      : patchGroup(groupIndex, { name: e.target.value })
                  }
                  placeholder={t("optionBuilder.groupNamePlaceholder")}
                />
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                {multiLocale && onTranslateGroup ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    loading={translatingGroup === groupIndex}
                    disabled={translatingGroup !== null}
                    onClick={async () => {
                      setTranslatingGroup(groupIndex);
                      try {
                        await onTranslateGroup(groupIndex);
                      } finally {
                        setTranslatingGroup(null);
                      }
                    }}
                  >
                    {t("optionBuilder.translateGroup")}
                  </Button>
                ) : null}
                <Button type="button" size="sm" variant="danger" onClick={() => removeGroup(groupIndex)}>
                  {t("optionBuilder.removeGroup")}
                </Button>
              </div>
            </div>

            {isPreference && !isTextPreference ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-xs text-zinc-600">
                  <span className="mb-1 block">{t("optionBuilder.prefTypeLabel")}</span>
                  <select
                    value={preferenceInput}
                    onChange={(e) =>
                      patchGroup(groupIndex, {
                        preference_input_type: e.target.value,
                        min_select: e.target.value === "text" ? 0 : Number(group.min_select ?? 0),
                        max_select: e.target.value === "text" ? 1 : Number(group.max_select ?? 1),
                      })
                    }
                    className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none focus:border-zinc-300"
                  >
                    <option value="single">{t("optionBuilder.prefType.single")}</option>
                    <option value="multi">{t("optionBuilder.prefType.multi")}</option>
                    <option value="text">{t("optionBuilder.prefType.text")}</option>
                  </select>
                </label>
                <label className="flex items-end gap-2 pb-1 text-xs text-zinc-600">
                  <input
                    type="checkbox"
                    checked={Boolean(group.required)}
                    onChange={(e) => patchGroup(groupIndex, { required: e.target.checked })}
                  />
                  {t("optionBuilder.required")}
                </label>
              </div>
            ) : null}

            {isTextPreference ? (
              <div className="rounded-lg border border-zinc-200/70 bg-white px-3 py-2 text-xs text-zinc-600">
                {t("optionBuilder.textPreferenceHint")}
              </div>
            ) : null}

            {!isTextPreference ? (
              <div className="space-y-2">
                <div className="text-xs font-medium text-zinc-600">
                  {isVariant ? t("optionBuilder.variantOptionsHint") : isPreference ? t("optionBuilder.preferenceOptionsHint") : t("optionBuilder.addonOptionsHint")}
                </div>
                {(group.options ?? []).map((option, optionIndex) => (
                  <div
                    key={`${option.id ?? "new"}-${optionIndex}`}
                    className="grid gap-2 rounded-lg border border-zinc-200/70 bg-white p-2 sm:grid-cols-[1fr_140px_auto]"
                  >
                    <Input
                      value={readLocalizedName(option, activeLocale, primaryLocale)}
                      onChange={(e) =>
                        multiLocale
                          ? patchOptionLocalized(groupIndex, optionIndex, e.target.value)
                          : patchOption(groupIndex, optionIndex, { name: e.target.value })
                      }
                      placeholder={
                        isPreference
                          ? t("optionBuilder.choiceNamePlaceholder")
                          : t("optionBuilder.optionNamePlaceholder")
                      }
                    />
                    {!isPreference ? (
                      <Input
                        type="number"
                        min={0}
                        step="1"
                        value={Number(option.price_delta ?? 0)}
                        onChange={(e) => patchOption(groupIndex, optionIndex, { price_delta: Number(e.target.value || 0) })}
                        placeholder={isVariant ? t("optionBuilder.unitPricePlaceholder") : t("optionBuilder.addonPricePlaceholder")}
                      />
                    ) : (
                      <div />
                    )}
                    <div className="flex items-center justify-end gap-2">
                      {!isPreference ? (
                        <label className="flex items-center gap-1 text-xs text-zinc-600">
                          <input
                            type="checkbox"
                            checked={Boolean(option.available ?? true)}
                            onChange={(e) => patchOption(groupIndex, optionIndex, { available: e.target.checked })}
                          />
                          {t("optionBuilder.enabled")}
                        </label>
                      ) : null}
                      {(group.options ?? []).length > 1 ? (
                        <Button type="button" size="sm" variant="ghost" onClick={() => removeOption(groupIndex, optionIndex)}>
                          {t("optionBuilder.remove")}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
                <Button type="button" size="sm" variant="secondary" onClick={() => addOption(groupIndex)}>
                  {isPreference ? t("optionBuilder.addChoice") : t("optionBuilder.addOption")}
                </Button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => toggleAdvanced(groupIndex)}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-700"
            >
              {showAdvanced ? t("optionBuilder.hideAdvanced") : t("optionBuilder.showAdvanced")}
            </button>

            {showAdvanced ? (
              <div className="grid gap-3 rounded-lg border border-zinc-200/70 bg-white p-3 sm:grid-cols-3">
                <label className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-700">{t("optionBuilder.requiredLabel")}</span>
                  <span className="flex items-center gap-2 text-xs text-zinc-600">
                    <input
                      type="checkbox"
                      checked={Boolean(group.required)}
                      onChange={(e) => patchGroup(groupIndex, { required: e.target.checked })}
                    />
                    {t("optionBuilder.requiredHint")}
                  </span>
                </label>
                <label className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-700">{t("optionBuilder.minSelectLabel")}</span>
                  <Input
                    type="number"
                    min={0}
                    max={20}
                    value={Number(group.min_select ?? 0)}
                    onChange={(e) => patchGroup(groupIndex, { min_select: Number(e.target.value || 0) })}
                  />
                  <span className="block text-[11px] leading-relaxed text-zinc-500">{t("optionBuilder.minSelectHint")}</span>
                </label>
                <label className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-700">{t("optionBuilder.maxSelectLabel")}</span>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={Number(group.max_select ?? 1)}
                    onChange={(e) => patchGroup(groupIndex, { max_select: Number(e.target.value || 1) })}
                  />
                  <span className="block text-[11px] leading-relaxed text-zinc-500">{t("optionBuilder.maxSelectHint")}</span>
                </label>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
