"use client";

import React, { useMemo, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import AssetImage from "../../components/ui/AssetImage";
import MenuItemImage from "../../components/menu/MenuItemImage";
import { formatPrice } from "../_shared/utils/formatPrice";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import {
  computeUnitPrice,
  formatOptionPriceDisplay,
  shouldShowOptionPrice,
} from "../../lib/menu/optionPricing.js";

/* ── Icons ─────────────────────────────────────────────── */

function SearchIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
  );
}
function FilterIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" />
    </svg>
  );
}
function HeartIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}
function StarIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function ClockIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function ArrowLeftIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}
function PlusIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" /><path d="M12 5v14" />
    </svg>
  );
}
function MinusIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
    </svg>
  );
}
function XIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18" /><path d="m6 6 12 12" />
    </svg>
  );
}
function MapPinIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function HomeIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}
function GridIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}
function CartIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </svg>
  );
}
function UserIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function PencilIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  );
}
function PhoneIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

/* ── Helpers ───────────────────────────────────────────── */

function normalizeOptionId(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function getItemMeta(id) {
  const s = String(id || "0");
  const n = s.charCodeAt(0) + s.charCodeAt(s.length > 1 ? 1 : 0);
  return {
    rating: (4.0 + (n % 10) * 0.1).toFixed(1),
    time: 15 + (n % 20),
    timeLabel: `${15 + (n % 10)}-${20 + (n % 15)}`,
  };
}

function offersFreeDelivery(settings) {
  const d = settings?.delivery;
  if (!d?.enabled) return false;
  const pricing = d.defaultPricing || {};
  if (pricing.freeDeliveryThreshold != null || Number(pricing.baseFee) === 0) return true;
  const zones = Array.isArray(d.zones) ? d.zones : [];
  return zones.some((z) => {
    const p = z?.pricing || {};
    return p.freeDeliveryThreshold != null || Number(p.baseFee) === 0;
  });
}

function useFavorites(menuId, isBuilder) {
  const [favorites, setFavorites] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return [];
    try {
      const stored = window.localStorage.getItem(`safrah:fav:${menuId}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const toggleFav = (itemId, e) => {
    e?.stopPropagation?.();
    if (isBuilder) return;
    setFavorites((prev) => {
      const idStr = String(itemId);
      const next = prev.includes(idStr) ? prev.filter((i) => i !== idStr) : [...prev, idStr];
      try {
        window.localStorage.setItem(`safrah:fav:${menuId}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  return { favorites, toggleFav };
}

function OrangeStepper({ quantity, onDec, onInc, primaryColor, min = 0 }) {
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={quantity <= min}
        onClick={onDec}
        className="flex h-8 w-8 items-center justify-center rounded-full text-white shadow-sm active:scale-90 disabled:opacity-40"
        style={{ backgroundColor: primaryColor }}
        aria-label="-"
      >
        <MinusIcon className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[1.25rem] text-center text-sm font-extrabold text-gray-900">{quantity}</span>
      <button
        type="button"
        onClick={onInc}
        className="flex h-8 w-8 items-center justify-center rounded-full text-white shadow-sm active:scale-90"
        style={{ backgroundColor: primaryColor }}
        aria-label="+"
      >
        <PlusIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ── Product detail ────────────────────────────────────── */

function ProductDetailsPage({
  item,
  runtime,
  primaryColor,
  onBack,
  onAdded,
  isFavorite,
  toggleFav,
  settings,
  showFreeDelivery,
}) {
  const { t, dir, locale } = useI18n();
  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
  const optionOnlyGroups = optionGroups.filter((g) => (g.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter((g) => (g.kind ?? "option") === "preference");

  const [selectedMap, setSelectedMap] = useState(() => {
    const next = new Map();
    if (!item) return next;
    for (const group of optionGroups) {
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      if ((group.kind ?? "option") === "option" && min > 0) {
        next.set(String(group.id), (group.options ?? []).slice(0, min).map((opt) => Number(opt.id)));
      }
    }
    return next;
  });

  const [preferencesMap, setPreferencesMap] = useState(() => {
    const next = {};
    if (!item) return next;
    for (const group of optionGroups) {
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      const inputType = group.preference_input_type ?? "single";
      if ((group.kind ?? "option") === "preference") {
        const key = String(group.preference_key ?? "").trim() || String(group.id);
        next[key] = inputType === "text" ? "" : min > 0
          ? (group.options ?? []).slice(0, min).map((opt) => String(opt.value ?? opt.id))
          : [];
      }
    }
    return next;
  });

  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const { rating } = getItemMeta(item?.id);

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
  const finalPrice = computeUnitPrice({
    basePrice: itemPrice,
    optionGroups: item?.optionGroups,
    selectedOptions,
  });
  const totalPrice = finalPrice * quantity;

  const contentsLines = useMemo(
    () =>
      String(item?.contents ?? "")
        .split("\n")
        .map((line) => line.replace(/^[•\s-*]+/, "").trim())
        .filter(Boolean),
    [item?.contents],
  );

  const selectionValid = useMemo(() => {
    if (!item) return false;
    const optionValid = runtime?.validateOptionSelection?.(item, selectedOptionIds)?.ok ?? true;
    const prefValid = runtime?.validatePreferenceSelection?.(item, preferencesMap)?.ok ?? true;
    return optionValid && prefValid;
  }, [item, preferencesMap, runtime, selectedOptionIds]);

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

  function preferenceKey(group) {
    return String(group.preference_key ?? "").trim() || String(group.id);
  }

  function setTextPreference(group, value) {
    setPreferencesMap((prev) => ({ ...prev, [preferenceKey(group)]: value }));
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
      if (exists) next = current.filter((v) => v !== optionValue);
      else if (multi) {
        next = [...current, optionValue];
        if (next.length > max) next = next.slice(next.length - max);
      } else next = [optionValue];
      return { ...prev, [key]: next };
    });
  }

  function handleAddToCart() {
    if (!item || !selectionValid || isAdding || !isItemAvailable(item)) return;
    setIsAdding(true);
    runtime?.addToCart?.(item.id, {
      optionIds: selectedOptionIds,
      preferences: preferencesMap,
      quantity,
    });
    setTimeout(() => {
      setIsAdding(false);
      onAdded?.();
    }, 280);
  }

  if (!item) return null;

  return (
    <div dir={dir} className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-[#F5F5F5] text-start animate-in slide-in-from-right duration-300">
      <div className="relative h-72 w-full flex-shrink-0 bg-gray-200">
        <MenuItemImage
          item={item}
          categoryName={item.categoryName}
          logoUrl={settings?.logo}
          className="h-full w-full object-cover"
          fallbackClassName="text-xl"
          fallbackText={item.name}
        />
        <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-md backdrop-blur-md active:scale-90"
          >
            <ArrowLeftIcon className={`h-5 w-5 text-gray-900 ${dir === "rtl" ? "scale-x-[-1]" : ""}`} />
          </button>
          <button
            type="button"
            onClick={(e) => toggleFav(item.id, e)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-md backdrop-blur-md active:scale-90"
          >
            <HeartIcon className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-900"}`} />
          </button>
        </div>
      </div>

      <div className="relative -mt-8 flex-1 overflow-y-auto rounded-t-[28px] bg-white pb-36 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
        <div className="p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="mb-2 text-2xl font-extrabold leading-tight text-gray-900">{item.name}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1 font-bold text-gray-800">
                  <StarIcon className="h-3.5 w-3.5 text-amber-400" />
                  {rating}
                </span>
                {showFreeDelivery ? (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {t("menu.delivery.freeDelivery")}
                  </span>
                ) : null}
              </div>
            </div>
            <div className="text-xl font-black" style={{ color: primaryColor }}>
              {formatPrice(itemPrice, settings, locale)}
            </div>
          </div>

          <div className="mb-6 flex items-center justify-center">
            <OrangeStepper
              quantity={quantity}
              primaryColor={primaryColor}
              min={1}
              onDec={() => setQuantity((q) => Math.max(1, q - 1))}
              onInc={() => setQuantity((q) => q + 1)}
            />
          </div>

          {item.description ? (
            <div className="mb-6">
              <h3 className="mb-2 text-sm font-extrabold text-gray-900">{t("menu.item.aboutDish")}</h3>
              <p className="text-sm leading-relaxed text-gray-500">{item.description}</p>
            </div>
          ) : null}

          {contentsLines.length > 0 ? (
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-extrabold text-gray-900">{t("menu.item.ingredients")}</h3>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {contentsLines.map((line, i) => {
                  const letter = line.charAt(0).toUpperCase();
                  return (
                    <div key={i} className="flex w-16 flex-shrink-0 flex-col items-center gap-1.5">
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-black text-white shadow-sm"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {letter}
                      </div>
                      <span className="line-clamp-2 text-center text-[10px] font-semibold text-gray-600">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="space-y-6">
            {optionOnlyGroups.map((group) => {
              const picked = new Set(selectedMap.get(String(group.id)) ?? []);
              const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
              const max = Math.max(1, Number(group.max_select ?? 1));
              const multi = max > 1;
              return (
                <section key={group.id} className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-gray-900">{group.name}</h3>
                    <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-bold text-gray-400">
                      {min > 0 ? t("menu.option.requiredPick", { max }) : t("menu.option.optionalMax", { max })}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(group.options ?? []).map((option) => {
                      const id = normalizeOptionId(option.id);
                      const checked = picked.has(id);
                      return (
                        <label
                          key={option.id}
                          className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition-colors active:scale-[0.98] ${
                            checked ? "border-transparent bg-orange-50" : "border-gray-100 bg-white"
                          }`}
                          style={checked ? { borderColor: primaryColor } : undefined}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type={multi ? "checkbox" : "radio"}
                              checked={checked}
                              onChange={(e) => pick(group, id, e.target.checked)}
                              className="h-4 w-4"
                              style={{ accentColor: primaryColor }}
                            />
                            <span className="text-sm font-semibold text-gray-900">{option.name}</span>
                          </div>
                          {shouldShowOptionPrice({ option, group }) ? (
                            <span className="text-sm font-bold text-gray-500">
                              {formatOptionPriceDisplay({
                                option,
                                group,
                                formatFn: (amount) => formatPrice(amount, settings, locale),
                              })}
                            </span>
                          ) : null}
                        </label>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {preferenceGroups.map((group) => {
              const key = preferenceKey(group);
              const inputType = group.preference_input_type ?? "single";
              const required = Boolean(group.required) || Number(group.min_select ?? 0) > 0;
              return (
                <section key={group.id} className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-gray-900">{group.name}</h3>
                    <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-bold text-gray-400">
                      {required ? t("menu.option.required") : t("menu.option.optional")}
                    </span>
                  </div>
                  {inputType === "text" ? (
                    <textarea
                      value={String(preferencesMap[key] ?? "")}
                      onChange={(e) => setTextPreference(group, e.target.value)}
                      maxLength={Math.max(1, Number(group.preference_max_length ?? 250))}
                      placeholder={t("menu.option.notesPlaceholder")}
                      className="w-full rounded-2xl border border-gray-100 bg-gray-50 p-4 text-sm outline-none focus:border-orange-300"
                      rows={3}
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
                            className={`flex cursor-pointer items-center rounded-2xl border p-3.5 transition-colors active:scale-[0.98] ${
                              checked ? "border-transparent bg-orange-50" : "border-gray-100 bg-white"
                            }`}
                            style={checked ? { borderColor: primaryColor } : undefined}
                          >
                            <div className="flex w-full items-center gap-3">
                              <input
                                type={inputType === "multi" ? "checkbox" : "radio"}
                                checked={checked}
                                onChange={() => togglePreferenceOption(group, option)}
                                className="h-4 w-4"
                                style={{ accentColor: primaryColor }}
                              />
                              <span className="text-sm font-semibold text-gray-900">{option.name}</span>
                            </div>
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

      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-gray-100 bg-white/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <button
          type="button"
          disabled={!selectionValid || isAdding || !isItemAvailable(item)}
          onClick={handleAddToCart}
          className="flex w-full items-center justify-between rounded-2xl px-6 py-4 text-base font-extrabold text-white shadow-lg active:scale-[0.98] disabled:opacity-50"
          style={{ backgroundColor: primaryColor }}
        >
          <span>
            {!isItemAvailable(item)
              ? t("menu.cart.unavailable")
              : isAdding
                ? t("menu.cart.adding")
                : t("menu.cart.addToCart")}
          </span>
          <span>{formatPrice(totalPrice, settings, locale)}</span>
        </button>
      </div>
    </div>
  );
}

/* ── Main template ─────────────────────────────────────── */

export default function VividBiteTemplate({ menu, categories, settings, runtime, builder }) {
  const { t, dir, locale } = useI18n();
  const primaryColor = settings?.primaryColor || "var(--safrah-primary, #FF5722)";
  const resolvedPrimary =
    typeof primaryColor === "string" && primaryColor.startsWith("var(")
      ? "#FF5722"
      : primaryColor;
  const logoUrl = menu?.settings?.logo || settings?.logo || menu?.logo;
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const showImages = settings?.showImages !== false;
  const showFreeDelivery = offersFreeDelivery(settings);

  const [history, setHistory] = useState(["home"]);
  const activePage = history[history.length - 1] || "home";
  const [browseMode, setBrowseMode] = useState("popular"); // popular | categories
  const [globalSearch, setGlobalSearch] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [filterCategoryId, setFilterCategoryId] = useState(null);

  const { favorites, toggleFav } = useFavorites(menu?.id, !!builder);

  const allItems = useMemo(
    () =>
      categories?.flatMap(
        (c) =>
          c.items?.map((i) => ({
            ...i,
            categoryName: c.name,
            categoryId: c.id,
            optionGroups: i.optionGroups || i.option_groups,
          })) || [],
      ) || [],
    [categories],
  );

  const navigateTo = (pageId) => setHistory((prev) => [...prev, pageId]);
  const navigateBack = () => setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  const handleDockNav = (pageId) => {
    setHistory([pageId]);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredHomeItems = useMemo(() => {
    let list = allItems;
    if (filterCategoryId) {
      list = list.filter((i) => String(i.categoryId) === String(filterCategoryId));
    }
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      list = list.filter(
        (i) => i.name?.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [allItems, globalSearch, filterCategoryId]);

  const popularItems = useMemo(() => filteredHomeItems.slice(0, 12), [filteredHomeItems]);

  const locationLabel =
    extras.restaurantLocation ||
    menu?.settings?.location ||
    menu?.settings?.address ||
    t("menu.restaurant.location");
  const locationUrl = extras.locationUrl || settings?.googleMapLink || "";
  const contactPhone = extras.contactPhone || menu?.phone || menu?.whatsapp || settings?.phone || "";
  const aboutStory = extras.aboutStory || settings?.description || menu?.description || "";
  const openingHours = extras.openingHours || "";

  /* ── Cards ──────────────────────────────────────────── */

  const renderGridCard = (item) => {
    const { rating, timeLabel } = getItemMeta(item.id);
    const isFav = favorites.includes(String(item.id));
    const unavailable = !isItemAvailable(item);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigateTo(`product:${item.id}`)}
        className={`flex flex-col overflow-hidden rounded-[22px] bg-white text-start shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-transform active:scale-[0.97] ${
          unavailable ? "opacity-70" : ""
        }`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          {showImages ? (
            <MenuItemImage
              item={item}
              categoryName={item.categoryName}
              logoUrl={logoUrl}
              className={`h-full w-full object-cover ${unavailable ? "grayscale-[30%]" : ""}`}
              fallbackClassName="text-xs"
              fallbackText={item.name}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-50 text-sm font-bold text-gray-400">
              {item.name}
            </div>
          )}
          <button
            type="button"
            onClick={(e) => toggleFav(item.id, e)}
            className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm active:scale-90"
          >
            <HeartIcon className={`h-3.5 w-3.5 ${isFav ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
          </button>
          <span
            className="absolute bottom-2 start-2 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {formatPrice(item.price, settings, locale)}
          </span>
          {unavailable ? (
            <span className="absolute start-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-bold text-white">
              {t("menu.cart.unavailable")}
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <h4 className="truncate text-sm font-extrabold text-gray-900">{item.name}</h4>
          <div className="flex items-center justify-between gap-2 text-[11px] text-gray-500">
            <span className="inline-flex items-center gap-1 font-bold text-gray-700">
              <StarIcon className="h-3 w-3 text-amber-400" />
              {rating}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold">
              <ClockIcon className="h-3 w-3" />
              {timeLabel} Min
            </span>
          </div>
        </div>
      </button>
    );
  };

  const renderListRow = (item) => {
    const { rating, timeLabel } = getItemMeta(item.id);
    const unavailable = !isItemAvailable(item);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigateTo(`product:${item.id}`)}
        className={`flex w-full items-center gap-3 rounded-[20px] bg-white p-2.5 text-start shadow-[0_4px_16px_rgba(0,0,0,0.05)] transition-transform active:scale-[0.98] ${
          unavailable ? "opacity-70" : ""
        }`}
      >
        <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-gray-100">
          {showImages ? (
            <MenuItemImage
              item={item}
              categoryName={item.categoryName}
              logoUrl={logoUrl}
              className="h-full w-full object-cover"
              fallbackClassName="text-[10px]"
              fallbackText={item.name}
            />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="mb-1 truncate text-sm font-extrabold text-gray-900">{item.name}</h4>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-gray-500">
            <span className="inline-flex items-center gap-1">
              <StarIcon className="h-3 w-3 text-amber-400" />
              {rating}
            </span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-3 w-3" />
              {timeLabel}
            </span>
          </div>
        </div>
        <span
          className="flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {formatPrice(item.price, settings, locale)}
        </span>
      </button>
    );
  };

  const renderCategoryCollage = (cat) => {
    const items = cat.items || [];
    const thumbs = items.slice(0, 3);
    const extra = Math.max(0, items.length - 3);
    return (
      <button
        key={cat.id}
        type="button"
        onClick={() => navigateTo(`category:${cat.id}`)}
        className="w-full overflow-hidden rounded-[24px] bg-white text-start shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-transform active:scale-[0.98]"
      >
        <div className="flex gap-1.5 p-2">
          <div className="h-28 flex-1 overflow-hidden rounded-2xl bg-gray-100">
            {thumbs[0] && showImages ? (
              <MenuItemImage
                item={thumbs[0]}
                categoryName={cat.name}
                logoUrl={logoUrl}
                className="h-full w-full object-cover"
                fallbackText={cat.name}
              />
            ) : cat.image ? (
              <AssetImage storedRef={cat.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-bold text-gray-400">
                {cat.name}
              </div>
            )}
          </div>
          <div className="flex w-20 flex-col gap-1.5">
            {[0, 1].map((idx) => {
              const thumb = thumbs[idx + 1];
              return (
                <div key={idx} className="relative flex-1 overflow-hidden rounded-xl bg-gray-100">
                  {thumb && showImages ? (
                    <MenuItemImage
                      item={thumb}
                      categoryName={cat.name}
                      logoUrl={logoUrl}
                      className="h-full w-full object-cover"
                      fallbackText=""
                    />
                  ) : null}
                  {idx === 1 && extra > 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-extrabold text-white">
                      +{extra}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 px-4 pb-3.5 pt-1">
          <div className="min-w-0">
            <h3 className="truncate text-base font-extrabold text-gray-900">{cat.name}</h3>
            <p className="text-[11px] font-semibold text-gray-400">
              {t("menu.marketplace.mealsCount", { count: items.length })}
            </p>
          </div>
          {showFreeDelivery ? (
            <span
              className="flex-shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {t("menu.delivery.freeDelivery")}
            </span>
          ) : null}
        </div>
      </button>
    );
  };

  /* ── Pages ──────────────────────────────────────────── */

  const renderHomePage = () => (
    <div className="flex flex-col gap-5 p-4 pb-28">
      <div className="flex items-center justify-between gap-3 pt-1">
        {locationUrl ? (
          <a
            href={locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex max-w-[55%] items-center gap-1.5 hover:opacity-80"
          >
            <MapPinIcon className="h-4 w-4 flex-shrink-0" style={{ color: resolvedPrimary }} />
            <span className="truncate text-sm font-bold text-gray-900">{locationLabel}</span>
          </a>
        ) : (
          <div className="flex max-w-[55%] items-center gap-1.5">
            <MapPinIcon className="h-4 w-4 flex-shrink-0" style={{ color: resolvedPrimary }} />
            <span className="truncate text-sm font-bold text-gray-900">{locationLabel}</span>
          </div>
        )}
        <div className="h-9 max-w-[100px]">
          {logoUrl ? (
            <AssetImage
              storedRef={logoUrl}
              alt={menu?.name || ""}
              className="h-9 max-w-[100px] object-contain"
              fallback={
                <span className="text-sm font-black" style={{ color: resolvedPrimary }}>
                  {menu?.name}
                </span>
              }
            />
          ) : (
            <span className="text-sm font-black" style={{ color: resolvedPrimary }}>
              {menu?.name}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder={t("menu.search.searchInMenu", { name: menu?.name || t("menu.nav.menu") })}
            className="w-full rounded-2xl border border-gray-100 bg-white py-3.5 pe-4 ps-10 text-sm font-semibold shadow-sm outline-none focus:ring-2"
            style={{ "--tw-ring-color": resolvedPrimary }}
          />
          {globalSearch ? (
            <button
              type="button"
              onClick={() => setGlobalSearch("")}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <XIcon className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setShowFilter(true)}
          className="flex h-[50px] w-[50px] flex-shrink-0 items-center justify-center rounded-2xl text-white shadow-md active:scale-95"
          style={{ backgroundColor: resolvedPrimary }}
          aria-label={t("menu.nav.categories")}
        >
          <FilterIcon className="h-5 w-5" />
        </button>
      </div>

      {filterCategoryId ? (
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500">{t("menu.nav.categories")}:</span>
          <button
            type="button"
            onClick={() => setFilterCategoryId(null)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {categories?.find((c) => String(c.id) === String(filterCategoryId))?.name}
            <XIcon className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      <div className="flex gap-2 rounded-full bg-gray-100/80 p-1">
        {[
          { id: "popular", label: t("menu.nav.featured") },
          { id: "categories", label: t("menu.nav.categories") },
        ].map((tab) => {
          const active = browseMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBrowseMode(tab.id)}
              className={`flex-1 rounded-full py-2.5 text-sm font-extrabold transition-all ${
                active ? "text-white shadow-sm" : "text-gray-600"
              }`}
              style={active ? { backgroundColor: resolvedPrimary } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {globalSearch.trim() ? (
        <div>
          <h3 className="mb-3 text-lg font-extrabold text-gray-900">{t("menu.search.results")}</h3>
          {filteredHomeItems.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">{filteredHomeItems.map(renderGridCard)}</div>
          ) : (
            <p className="py-10 text-center text-sm font-semibold text-gray-400">
              {t("menu.search.noResultsFor", { query: globalSearch })}
            </p>
          )}
        </div>
      ) : browseMode === "popular" ? (
        <div>
          <h3 className="mb-3 text-lg font-extrabold text-gray-900">{t("menu.nav.featured")}</h3>
          {popularItems.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">{popularItems.map(renderGridCard)}</div>
          ) : (
            <p className="py-10 text-center text-sm font-semibold text-gray-400">
              {t("menu.marketplace.noCategoryItems")}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {(categories || []).map(renderCategoryCollage)}
          {!categories?.length ? (
            <p className="py-10 text-center text-sm font-semibold text-gray-400">
              {t("menu.marketplace.noCategoryItems")}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );

  const renderCategoryPage = (categoryId) => {
    const category = categories?.find((c) => String(c.id) === String(categoryId));
    if (!category) return renderHomePage();
    const items = category.items || [];
    return (
      <div className="flex min-h-dvh flex-col bg-[#F5F5F5] pb-28">
        <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-gray-100 bg-white/95 px-4 py-3 backdrop-blur-md">
          <button
            type="button"
            onClick={navigateBack}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 active:scale-90"
          >
            <ArrowLeftIcon className={`h-4 w-4 ${dir === "rtl" ? "scale-x-[-1]" : ""}`} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-extrabold text-gray-900">{category.name}</h1>
            <p className="text-[11px] font-semibold text-gray-400">
              {t("menu.marketplace.mealsAvailable", { count: items.length })}
            </p>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide">
          {(categories || []).map((cat) => {
            const active = String(cat.id) === String(categoryId);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateTo(`category:${cat.id}`)}
                className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  active ? "text-white" : "bg-white text-gray-600 shadow-sm"
                }`}
                style={active ? { backgroundColor: resolvedPrimary } : undefined}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-3 px-4">
          {items.map((item) =>
            renderListRow({
              ...item,
              categoryName: category.name,
              categoryId: category.id,
              optionGroups: item.optionGroups || item.option_groups,
            }),
          )}
          {!items.length ? (
            <p className="py-12 text-center text-sm font-semibold text-gray-400">
              {t("menu.marketplace.noCategoryItems")}
            </p>
          ) : null}
        </div>
      </div>
    );
  };

  const renderCategoriesDock = () => (
    <div className="flex flex-col gap-4 p-4 pb-28">
      <h2 className="text-2xl font-black text-gray-900">{t("menu.nav.exploreMenu")}</h2>
      {(categories || []).map(renderCategoryCollage)}
    </div>
  );

  const renderFavoritesPage = () => {
    const favItems = allItems.filter((i) => favorites.includes(String(i.id)));
    return (
      <div className="p-4 pb-28">
        <h2 className="mb-5 text-2xl font-black text-gray-900">{t("menu.nav.favorites")}</h2>
        {favItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">{favItems.map(renderGridCard)}</div>
        ) : (
          <div className="flex flex-col items-center gap-4 px-6 pt-16 text-center">
            <HeartIcon className="h-14 w-14 text-gray-200" />
            <p className="text-sm font-semibold text-gray-500">{t("menu.favorites.emptyHintMarket")}</p>
            <button
              type="button"
              onClick={() => handleDockNav("home")}
              className="rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {t("menu.onboarding.startExplore")}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderAboutPage = () => (
    <div className="space-y-4 p-4 pb-28">
      <h2 className="text-2xl font-black text-gray-900">{t("menu.nav.profile")}</h2>
      <div className="overflow-hidden rounded-[24px] bg-white p-5 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gray-100">
            {logoUrl ? (
              <AssetImage storedRef={logoUrl} alt="" className="h-full w-full object-contain p-1" />
            ) : (
              <UserIcon className="h-6 w-6 text-gray-400" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-gray-900">
              {menu?.name || t("menu.restaurant.defaultName")}
            </h3>
            {showFreeDelivery ? (
              <span
                className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                style={{ backgroundColor: resolvedPrimary }}
              >
                {t("menu.delivery.freeDelivery")}
              </span>
            ) : null}
          </div>
        </div>
        {aboutStory ? (
          <div className="mb-4">
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-400">
              {t("menu.restaurant.ourStory")}
            </h4>
            <p className="text-sm leading-relaxed text-gray-600">{aboutStory}</p>
          </div>
        ) : null}
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-2xl bg-gray-50 p-3">
            <MapPinIcon className="mt-0.5 h-4 w-4 flex-shrink-0" style={{ color: resolvedPrimary }} />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase text-gray-400">
                {t("menu.restaurant.locationLabel")}
              </div>
              <div className="text-sm font-semibold text-gray-800">{locationLabel}</div>
              {locationUrl ? (
                <a
                  href={locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs font-bold"
                  style={{ color: resolvedPrimary }}
                >
                  {t("menu.restaurant.viewOnMap")}
                </a>
              ) : null}
            </div>
          </div>
          {openingHours ? (
            <div className="flex items-start gap-3 rounded-2xl bg-gray-50 p-3">
              <ClockIcon className="mt-0.5 h-4 w-4 flex-shrink-0" style={{ color: resolvedPrimary }} />
              <div>
                <div className="text-[10px] font-bold uppercase text-gray-400">
                  {t("menu.restaurant.hoursLabel")}
                </div>
                <div className="text-sm font-semibold text-gray-800">{openingHours}</div>
              </div>
            </div>
          ) : null}
          {contactPhone ? (
            <a
              href={`tel:${contactPhone}`}
              className="flex items-start gap-3 rounded-2xl bg-gray-50 p-3"
            >
              <PhoneIcon className="mt-0.5 h-4 w-4 flex-shrink-0" style={{ color: resolvedPrimary }} />
              <div>
                <div className="text-[10px] font-bold uppercase text-gray-400">
                  {t("menu.restaurant.phoneLabel")}
                </div>
                <div className="text-sm font-semibold text-gray-800" dir="ltr">
                  {contactPhone}
                </div>
              </div>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );

  const renderCartPage = () => {
    const lines = runtime?.cartLines || [];
    const total = runtime?.cartTotal || 0;
    return (
      <div className="flex min-h-[70vh] flex-col p-4 pb-28">
        <h2 className="mb-5 text-2xl font-black text-gray-900">{t("menu.cart.title")}</h2>
        {lines.length > 0 ? (
          <div className="flex flex-1 flex-col gap-4">
            <button
              type="button"
              onClick={() => runtime?.openCheckout?.() || runtime?.setCheckoutOpen?.(true)}
              className="flex w-full items-center gap-3 rounded-[20px] bg-white p-4 text-start shadow-[0_4px_16px_rgba(0,0,0,0.05)]"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl text-white"
                style={{ backgroundColor: resolvedPrimary }}
              >
                <MapPinIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-gray-900">{t("menu.cart.checkout")}</div>
                <div className="truncate text-xs font-semibold text-gray-500">{locationLabel}</div>
              </div>
              <PencilIcon className="h-4 w-4 text-gray-400" />
            </button>

            <div className="space-y-3">
              {lines.map((line) => (
                <div
                  key={line.id || line.key}
                  className="flex items-center gap-3 rounded-[20px] bg-white p-3 shadow-[0_4px_16px_rgba(0,0,0,0.05)]"
                >
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-2xl bg-gray-100">
                    {line.item?.image ? (
                      <AssetImage storedRef={line.item.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-lg">🍽️</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-extrabold text-gray-900">{line.item?.name}</h4>
                    <p className="mt-0.5 text-sm font-bold" style={{ color: resolvedPrimary }}>
                      {formatPrice(line.lineTotal ?? line.unitPrice, settings, locale)}
                    </p>
                  </div>
                  <OrangeStepper
                    quantity={line.quantity || 0}
                    primaryColor={resolvedPrimary}
                    min={0}
                    onDec={() => runtime?.setQty?.(line.id, Math.max(0, (line.quantity || 1) - 1))}
                    onInc={() => runtime?.setQty?.(line.id, (line.quantity || 0) + 1)}
                  />
                </div>
              ))}
            </div>

            <div className="mt-auto rounded-[20px] bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.05)]">
              <div className="mb-2 flex justify-between text-sm font-bold text-gray-500">
                <span>{t("menu.cart.subtotal")}</span>
                <span>{formatPrice(total, settings, locale)}</span>
              </div>
              <div className="mb-4 flex justify-between text-lg font-black text-gray-900">
                <span>{t("menu.cart.total")}</span>
                <span style={{ color: resolvedPrimary }}>{formatPrice(total, settings, locale)}</span>
              </div>
              <button
                type="button"
                onClick={() => runtime?.openCheckout?.() || runtime?.setCheckoutOpen?.(true)}
                className="w-full rounded-2xl py-4 text-center text-base font-extrabold text-white shadow-lg active:scale-[0.98]"
                style={{ backgroundColor: resolvedPrimary }}
              >
                {t("menu.cart.checkout")}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <CartIcon className="h-14 w-14 text-gray-200" />
            <p className="text-sm font-semibold text-gray-500">{t("menu.cart.emptyHintMarket")}</p>
            <button
              type="button"
              onClick={() => handleDockNav("home")}
              className="rounded-full px-8 py-3.5 text-sm font-bold text-white shadow-lg"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {t("menu.onboarding.startOrder")}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderActiveView = () => {
    if (activePage.startsWith("product:")) {
      const itemId = activePage.split(":")[1];
      const item = allItems.find((i) => String(i.id) === itemId);
      return (
        <ProductDetailsPage
          key={itemId}
          item={item}
          runtime={runtime}
          primaryColor={resolvedPrimary}
          settings={settings}
          isFavorite={favorites.includes(itemId)}
          toggleFav={toggleFav}
          onBack={navigateBack}
          onAdded={navigateBack}
          showFreeDelivery={showFreeDelivery}
        />
      );
    }
    if (activePage.startsWith("category:")) {
      return renderCategoryPage(activePage.split(":")[1]);
    }
    switch (activePage) {
      case "home":
        return renderHomePage();
      case "categories":
        return renderCategoriesDock();
      case "favorites":
        return renderFavoritesPage();
      case "about":
        return renderAboutPage();
      case "cart":
        return renderCartPage();
      default:
        return renderHomePage();
    }
  };

  const cartItemCount = runtime?.cartCount || 0;
  const hideDock = activePage.startsWith("product:") || activePage.startsWith("category:");

  const dockItems = [
    { id: "home", icon: HomeIcon, label: t("menu.nav.home") },
    { id: "categories", icon: GridIcon, label: t("menu.nav.categories") },
    { id: "cart", icon: CartIcon, label: t("menu.nav.cart"), center: true },
    { id: "favorites", icon: HeartIcon, label: t("menu.nav.favorites") },
    { id: "about", icon: UserIcon, label: t("menu.nav.profile") },
  ];

  return (
    <div
      dir={dir}
      className="relative min-h-dvh w-full bg-[#F5F5F5] font-sans text-gray-900"
      style={{ "--safrah-vivid": resolvedPrimary }}
    >
      {renderActiveView()}

      {showFilter ? (
        <div className="fixed inset-0 z-[110] flex flex-col justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <button type="button" className="absolute inset-0" aria-label="close" onClick={() => setShowFilter(false)} />
          <div className="relative max-h-[70vh] overflow-y-auto rounded-t-[28px] bg-white p-5 pb-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-gray-200" />
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-gray-900">{t("menu.nav.categories")}</h3>
              <button
                type="button"
                onClick={() => setShowFilter(false)}
                className="rounded-full bg-gray-100 p-2 active:scale-90"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setFilterCategoryId(null);
                  setBrowseMode("popular");
                  setShowFilter(false);
                }}
                className={`rounded-2xl px-4 py-3 text-start text-sm font-bold ${
                  !filterCategoryId ? "text-white" : "bg-gray-50 text-gray-800"
                }`}
                style={!filterCategoryId ? { backgroundColor: resolvedPrimary } : undefined}
              >
                {t("menu.nav.featured")}
              </button>
              {(categories || []).map((cat) => {
                const active = String(filterCategoryId) === String(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setFilterCategoryId(cat.id);
                      setBrowseMode("popular");
                      setShowFilter(false);
                    }}
                    className={`rounded-2xl px-4 py-3 text-start text-sm font-bold ${
                      active ? "text-white" : "bg-gray-50 text-gray-800"
                    }`}
                    style={active ? { backgroundColor: resolvedPrimary } : undefined}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {!hideDock ? (
        <div
          className={`${builder ? "absolute" : "fixed"} bottom-0 inset-x-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2`}
        >
          <div className="relative mx-auto flex max-w-md items-end justify-between rounded-[28px] bg-white px-3 pb-2.5 pt-2 shadow-[0_12px_40px_rgba(0,0,0,0.12)]">
            {dockItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              if (item.center) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleDockNav(item.id)}
                    className="relative -mt-8 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-[0_10px_24px_rgba(255,87,34,0.45)] transition-transform active:scale-90"
                    style={{ backgroundColor: resolvedPrimary }}
                    aria-label={item.label}
                  >
                    <Icon className="h-6 w-6" />
                    {cartItemCount > 0 ? (
                      <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-900 px-1 text-[10px] font-bold text-white">
                        {cartItemCount > 99 ? "99+" : cartItemCount}
                      </span>
                    ) : null}
                  </button>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleDockNav(item.id)}
                  className="flex flex-1 flex-col items-center gap-0.5 py-1 transition-colors active:scale-90"
                  aria-label={item.label}
                >
                  <Icon
                    className={`h-5 w-5 ${isActive ? "" : "text-gray-400"}`}
                    style={isActive ? { color: resolvedPrimary } : undefined}
                  />
                  <span
                    className={`text-[10px] font-bold ${isActive ? "" : "text-gray-400"}`}
                    style={isActive ? { color: resolvedPrimary } : undefined}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
