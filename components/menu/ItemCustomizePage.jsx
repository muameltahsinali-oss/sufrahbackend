"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "../ui/cn";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { computeUnitPrice, formatOptionPriceDisplay, shouldShowOptionPrice } from "../../lib/menu/optionPricing.js";
import { Check, ArrowRight, Minus, Plus } from "lucide-react";
import MenuItemImage from "./MenuItemImage";
import { useI18n } from "../../lib/i18n/useI18n";
import { initials } from "../../templates/_shared/utils/initials";

function normalizeOptionId(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function ItemCustomizePage({ item, runtime }) {
  const { t, dir } = useI18n();
  const [selectedMap, setSelectedMap] = useState(() => new Map());
  const [preferencesMap, setPreferencesMap] = useState({});
  const [quantity, setQuantity] = useState(1);
  const itemId = item?.id ? String(item.id) : "";

  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
  const optionOnlyGroups = optionGroups.filter((group) => (group.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter((group) => (group.kind ?? "option") === "preference");

  useEffect(() => {
    if (!item) {
      queueMicrotask(() => {
        setSelectedMap(new Map());
        setPreferencesMap({});
        setQuantity(1);
      });
      return;
    }
    const groups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
    const nextSelections = new Map();
    const nextPreferences = {};
    for (const group of groups) {
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      const inputType = group.preference_input_type ?? "single";
      if ((group.kind ?? "option") === "option" && min > 0) {
        nextSelections.set(String(group.id), (group.options ?? []).slice(0, min).map((opt) => Number(opt.id)));
      } else if ((group.kind ?? "option") === "preference") {
        const key = String(group.preference_key ?? "").trim() || String(group.id);
        if (inputType !== "text" && min > 0) {
          nextPreferences[key] = (group.options ?? []).slice(0, min).map((opt) => String(opt.value ?? opt.id));
        } else {
          nextPreferences[key] = inputType === "text" ? "" : [];
        }
      }
    }
    queueMicrotask(() => {
      setSelectedMap(nextSelections);
      setPreferencesMap(nextPreferences);
      setQuantity(1);
    });
  }, [itemId, item]);

  const selectedOptionIds = useMemo(() => {
    const ids = [];
    for (const arr of selectedMap.values()) ids.push(...arr);
    return [...new Set(ids)];
  }, [selectedMap]);

  const selectedOptions = useMemo(() => {
    if (!item) return [];
    return runtime?.resolveSelectedOptions?.(item, selectedOptionIds) ?? [];
  }, [item, runtime, selectedOptionIds]);

  const itemPrice = Number(item?.price || 0);
  const unitPrice = computeUnitPrice({
    basePrice: itemPrice,
    optionGroups: item?.optionGroups,
    selectedOptions,
  });
  const finalPrice = unitPrice * quantity;

  function pick(group, optionId, checked) {
    const gid = String(group.id);
    const max = Math.max(1, Number(group.max_select ?? 1));
    const multi = max > 1;
    setSelectedMap((prev) => {
      const next = new Map(prev);
      const current = new Set(next.get(gid) ?? []);
      const id = normalizeOptionId(optionId);
      if (checked) {
        if (!multi) current.clear();
        current.add(id);
        if (multi && current.size > max) {
          const arr = [...current];
          current.clear();
          for (const kept of arr.slice(arr.length - max)) current.add(kept);
        }
      } else {
        current.delete(id);
      }
      next.set(gid, [...current]);
      return next;
    });
  }

  function submit() {
    if (!item) return;
    for (let i = 0; i < quantity; i += 1) {
      const ok = runtime?.addToCart?.(item.id, {
        optionIds: selectedOptionIds,
        preferences: preferencesMap,
      });
      if (!ok) return;
    }
    runtime.closeCustomize();
  }

  function preferenceKey(group) {
    return String(group.preference_key ?? "").trim() || String(group.id);
  }

  function setTextPreference(group, value) {
    const key = preferenceKey(group);
    setPreferencesMap((prev) => ({ ...prev, [key]: value }));
  }

  function togglePreferenceOption(group, option) {
    const key = preferenceKey(group);
    const max = Math.max(1, Number(group.max_select ?? 1));
    const multi = (group.preference_input_type ?? "single") === "multi" || max > 1;
    const optionValue = String(option.value ?? option.id);
    setPreferencesMap((prev) => {
      const current = Array.isArray(prev[key]) ? [...prev[key]] : [];
      const exists = current.includes(optionValue);
      let next = current;
      if (exists) {
        next = current.filter((v) => v !== optionValue);
      } else if (multi) {
        next = [...current, optionValue];
        if (next.length > max) next = next.slice(next.length - max);
      } else {
        next = [optionValue];
      }
      return { ...prev, [key]: next };
    });
  }

  const selectionValid = useMemo(() => {
    if (!item) return false;
    const optionValid = runtime?.validateOptionSelection?.(item, selectedOptionIds)?.ok ?? true;
    const prefValid = runtime?.validatePreferenceSelection?.(item, preferencesMap)?.ok ?? true;
    return optionValid && prefValid;
  }, [item, preferencesMap, runtime, selectedOptionIds]);

  if (!item) return null;

  const categoryName = item?.categoryName || "";

  return (
    <div className="min-h-screen bg-zinc-50 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] font-sans text-zinc-900" dir={dir}>
      <div className="relative mx-auto max-w-lg">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-200">
          <MenuItemImage
            item={{ ...item, image: resolveAssetUrl(item.image) }}
            categoryName={categoryName}
            alt={item.name}
            className="h-full w-full object-cover"
            fallbackClassName="text-lg"
            fallbackText={initials(item.name)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
          <button
            type="button"
            onClick={() => runtime.closeCustomize()}
            className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md transition hover:bg-black/50"
            aria-label={t("menu.nav.close")}
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>

        <div className="-mt-6 relative rounded-t-3xl bg-white px-5 pb-6 pt-6 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
          <div className="mb-5 text-start">
            <h1 className="text-2xl font-extrabold leading-tight text-zinc-900">{item.name}</h1>
            {item.description ? (
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.description}</p>
            ) : null}
            <p className="mt-3 text-xl font-extrabold text-brand">{runtime?.formatMoney?.(itemPrice)}</p>
          </div>

          <div className="mb-6 flex items-center justify-between rounded-2xl border border-zinc-100 bg-zinc-50 px-4 py-3">
            <span className="text-sm font-bold text-zinc-800">{t("common.qty")}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700"
                aria-label="-"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[1.5rem] text-center text-base font-extrabold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white"
                aria-label="+"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-7">
            {optionOnlyGroups.map((group) => {
              const picked = new Set(selectedMap.get(String(group.id)) ?? []);
              const max = Math.max(1, Number(group.max_select ?? 1));
              const multi = max > 1;
              const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);

              return (
                <section key={group.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-extrabold text-zinc-900">{group.name}</h2>
                    <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600">
                      {min > 0
                        ? t("customizeSheet.required", { min, max })
                        : t("customizeSheet.optional", { max })}
                    </span>
                  </div>

                  {!multi && (group.options?.length || 0) <= 4 ? (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {(group.options ?? []).map((option) => {
                        const id = normalizeOptionId(option.id);
                        const checked = picked.has(id);
                        return (
                          <label
                            key={id}
                            className={cn(
                              "flex cursor-pointer flex-col items-center justify-center rounded-2xl border p-3 text-center transition",
                              checked ? "border-brand bg-brand/5" : "border-zinc-200 hover:border-zinc-300",
                            )}
                          >
                            <input type="radio" className="hidden" checked={checked} onChange={(e) => pick(group, id, e.target.checked)} />
                            <span className={cn("text-sm font-bold", checked ? "text-brand" : "text-zinc-700")}>{option.name}</span>
                            {shouldShowOptionPrice({ option, group }) ? (
                              <span className="mt-1 text-[10px] font-semibold text-zinc-500">
                                {formatOptionPriceDisplay({ option, group, formatFn: runtime?.formatMoney })}
                              </span>
                            ) : null}
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(group.options ?? []).map((option) => {
                        const id = normalizeOptionId(option.id);
                        const checked = picked.has(id);
                        return (
                          <label
                            key={id}
                            className={cn(
                              "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition",
                              checked ? "border-brand bg-brand/5" : "border-zinc-100 bg-zinc-50",
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                  checked ? "border-brand bg-brand" : "border-zinc-300 bg-white",
                                )}
                              >
                                {checked ? <Check className="h-3.5 w-3.5 text-white" /> : null}
                              </div>
                              <span className="text-sm font-semibold text-zinc-800">{option.name}</span>
                            </div>
                            {shouldShowOptionPrice({ option, group }) ? (
                              <span className="shrink-0 text-xs font-semibold text-zinc-500">
                                {formatOptionPriceDisplay({ option, group, formatFn: runtime?.formatMoney })}
                              </span>
                            ) : null}
                            <input
                              type={multi ? "checkbox" : "radio"}
                              className="hidden"
                              checked={checked}
                              onChange={(e) => pick(group, id, e.target.checked)}
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}

            {preferenceGroups.map((group) => {
              const key = preferenceKey(group);
              const inputType = group.preference_input_type ?? "single";
              const max = Math.max(1, Number(group.max_select ?? 1));
              const multi = inputType === "multi" || max > 1;

              return (
                <section key={group.id} className="space-y-3">
                  <h2 className="text-base font-extrabold text-zinc-900">{group.name}</h2>

                  {inputType === "text" ? (
                    <textarea
                      value={String(preferencesMap[key] ?? "")}
                      onChange={(e) => setTextPreference(group, e.target.value)}
                      maxLength={Math.max(1, Number(group.preference_max_length ?? 250))}
                      placeholder={t("customizeSheet.prefTextPlaceholder")}
                      className="min-h-[100px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                    />
                  ) : (
                    <div className="space-y-2">
                      {(group.options ?? []).map((option) => {
                        const optionValue = String(option.value ?? option.id);
                        const selectedValues = Array.isArray(preferencesMap[key]) ? preferencesMap[key] : [];
                        const checked = selectedValues.includes(optionValue);

                        return (
                          <label
                            key={option.id}
                            className={cn(
                              "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition",
                              checked ? "border-brand bg-brand/5" : "border-zinc-100 bg-zinc-50",
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={cn(
                                  "flex h-5 w-5 items-center justify-center rounded-md border transition-colors",
                                  checked ? "border-brand bg-brand" : "border-zinc-300 bg-white",
                                )}
                              >
                                {checked ? <Check className="h-3.5 w-3.5 text-white" /> : null}
                              </div>
                              <span className="text-sm font-semibold text-zinc-800">{option.name}</span>
                            </div>
                            <input
                              type={multi ? "checkbox" : "radio"}
                              className="hidden"
                              checked={checked}
                              onChange={() => togglePreferenceOption(group, option)}
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-100 bg-white/95 p-4 backdrop-blur-lg pb-safe-item">
        <div className="mx-auto max-w-lg">
          <button
            type="button"
            onClick={submit}
            disabled={!selectionValid}
            className="flex w-full items-center justify-between rounded-2xl bg-brand px-5 py-4 text-white shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="font-extrabold">{t("menu.cart.addToCart")}</span>
            <span className="font-extrabold">{runtime?.formatMoney?.(finalPrice)}</span>
          </button>
        </div>
      </div>

      <style jsx global>{`
        .pb-safe-item {
          padding-bottom: max(1rem, env(safe-area-inset-bottom, 1rem));
        }
      `}</style>
    </div>
  );
}
