"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "../ui/Modal";
import { cn } from "../ui/cn";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { computeUnitPrice, formatOptionPriceDisplay, shouldShowOptionPrice } from "../../lib/menu/optionPricing.js";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { Check } from "lucide-react";

function normalizeOptionId(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function ItemCustomizeSheet({ open, item, runtime, onClose }) {
  const { t } = useI18n();
  const [selectedMap, setSelectedMap] = useState(() => new Map());
  const [preferencesMap, setPreferencesMap] = useState({});
  const itemId = item?.id ? String(item.id) : "";

  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
  const optionOnlyGroups = optionGroups.filter((group) => (group.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter((group) => (group.kind ?? "option") === "preference");

  useEffect(() => {
    if (!open || !item) {
      queueMicrotask(() => {
        setSelectedMap(new Map());
        setPreferencesMap({});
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
    });
  }, [open, itemId, item]);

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
    const ok = runtime?.addToCart?.(item.id, {
      optionIds: selectedOptionIds,
      preferences: preferencesMap,
    });
    if (ok) onClose?.();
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

  const unavailable = !isItemAvailable(item);
  const selectionValid = useMemo(() => {
    if (!item) return false;
    const optionValid = runtime?.validateOptionSelection?.(item, selectedOptionIds)?.ok ?? true;
    const prefValid = runtime?.validatePreferenceSelection?.(item, preferencesMap)?.ok ?? true;
    return optionValid && prefValid;
  }, [item, preferencesMap, runtime, selectedOptionIds]);

  return (
    <Modal
      open={open && !!item}
      onClose={onClose}
      title={item?.name || "تخصيص الطلب"}
      className="max-w-[min(480px,calc(100%-1rem))] p-0 overflow-hidden bg-[#F9FAFB]"
    >
      {!item ? null : (
        <div className="flex flex-col max-h-[85vh] bg-white rounded-t-3xl overflow-hidden relative pb-safe" dir="rtl">
          
          <div className="flex-1 overflow-y-auto pb-24">
              {/* Header Image */}
              <div className="w-full h-56 bg-slate-100 relative">
                  {item.image ? (
                      <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🍕</div>
                  )}
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
              </div>

              {/* Item Info */}
              <div className="px-5 pt-2 pb-5 bg-white">
                  <h2 className="text-xl font-extrabold text-slate-900">{item.name}</h2>
                  {item.description && (
                      <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                          {item.description}
                      </p>
                  )}
                  <div className="text-lg font-extrabold text-[#00A082] mt-3">
                      {runtime?.formatMoney?.(itemPrice)}
                  </div>
              </div>

              {/* Options */}
              <div className="px-5 pb-6 space-y-6 bg-white">
                  {optionOnlyGroups.map((group) => {
                      const picked = new Set(selectedMap.get(String(group.id)) ?? []);
                      const max = Math.max(1, Number(group.max_select ?? 1));
                      const multi = max > 1;

                      return (
                          <div key={group.id} className="space-y-3">
                              <h3 className="font-extrabold text-slate-900">{group.name}</h3>
                              
                              {/* If single select with <= 3 options, show as grid boxes */}
                              {!multi && (group.options?.length || 0) <= 4 ? (
                                  <div className="grid grid-cols-3 gap-3">
                                      {(group.options ?? []).map(option => {
                                          const id = normalizeOptionId(option.id);
                                          const checked = picked.has(id);
                                          return (
                                              <label key={id} className={cn(
                                                  "flex flex-col items-center justify-center p-3 rounded-2xl border text-center cursor-pointer transition-all",
                                                  checked ? "border-[#00A082] bg-[#00A082]/5" : "border-slate-200 hover:border-slate-300"
                                              )}>
                                                  <input type="radio" className="hidden" checked={checked} onChange={(e) => pick(group, id, e.target.checked)} />
                                                  <span className={cn("text-sm font-bold", checked ? "text-[#00A082]" : "text-slate-700")}>{option.name}</span>
                                                  {shouldShowOptionPrice({ option, group }) ? (
                                                      <span className="text-[10px] font-semibold text-slate-500 mt-1">
                                                        {formatOptionPriceDisplay({
                                                          option,
                                                          group,
                                                          formatFn: runtime?.formatMoney,
                                                        })}
                                                      </span>
                                                  ) : null}
                                              </label>
                                          );
                                      })}
                                  </div>
                              ) : (
                                  /* List view for multi-select or many options */
                                  <div className="space-y-3">
                                      {(group.options ?? []).map(option => {
                                          const id = normalizeOptionId(option.id);
                                          const checked = picked.has(id);
                                          return (
                                              <label key={id} className="flex items-center justify-between cursor-pointer">
                                                  <div className="flex items-center gap-3">
                                                      <div className={cn(
                                                          "w-5 h-5 rounded flex items-center justify-center border transition-colors",
                                                          checked ? "bg-[#00A082] border-[#00A082]" : "border-slate-300 bg-white"
                                                      )}>
                                                          {checked && <Check className="w-3.5 h-3.5 text-white" />}
                                                      </div>
                                                      <span className="text-sm font-semibold text-slate-800">{option.name}</span>
                                                  </div>
                                                  {shouldShowOptionPrice({ option, group }) ? (
                                                      <span className="text-xs font-semibold text-slate-500">
                                                        {formatOptionPriceDisplay({
                                                          option,
                                                          group,
                                                          formatFn: runtime?.formatMoney,
                                                        })}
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
                          </div>
                      );
                  })}

                  {/* Preferences */}
                  {preferenceGroups.map((group) => {
                      const key = preferenceKey(group);
                      const inputType = group.preference_input_type ?? "single";
                      const max = Math.max(1, Number(group.max_select ?? 1));
                      const multi = inputType === "multi" || max > 1;

                      return (
                          <div key={group.id} className="space-y-3">
                              <h3 className="font-extrabold text-slate-900">{group.name}</h3>
                              
                              {inputType === "text" ? (
                                  <textarea
                                      value={String(preferencesMap[key] ?? "")}
                                      onChange={(e) => setTextPreference(group, e.target.value)}
                                      maxLength={Math.max(1, Number(group.preference_max_length ?? 250))}
                                      placeholder="أكتب ملاحظاتك هنا..."
                                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-[#00A082] focus:ring-1 focus:ring-[#00A082] outline-none min-h-[100px]"
                                  />
                              ) : (
                                  <div className="space-y-3">
                                      {(group.options ?? []).map(option => {
                                          const optionValue = String(option.value ?? option.id);
                                          const selectedValues = Array.isArray(preferencesMap[key]) ? preferencesMap[key] : [];
                                          const checked = selectedValues.includes(optionValue);
                                          
                                          return (
                                              <label key={option.id} className="flex items-center justify-between cursor-pointer">
                                                  <div className="flex items-center gap-3">
                                                      <div className={cn(
                                                          "w-5 h-5 rounded flex items-center justify-center border transition-colors",
                                                          checked ? "bg-[#00A082] border-[#00A082]" : "border-slate-300 bg-white"
                                                      )}>
                                                          {checked && <Check className="w-3.5 h-3.5 text-white" />}
                                                      </div>
                                                      <span className="text-sm font-semibold text-slate-800">{option.name}</span>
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
                          </div>
                      );
                  })}
              </div>
          </div>

          {/* Bottom Fixed Button */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 shadow-[0_-8px_20px_rgba(0,0,0,0.03)] z-10 pb-safe">
              <button
                  onClick={submit}
                  disabled={!selectionValid || unavailable}
                  className="w-full bg-[#00A082] hover:bg-[#008c72] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold py-4 px-6 rounded-2xl flex items-center justify-between transition-colors shadow-sm"
              >
                  <span>{unavailable ? t("preview.unavailable") : "أضف إلى السلة"}</span>
                  <span>{runtime?.formatMoney?.(finalPrice)}</span>
              </button>
          </div>
          
          <style jsx global>{`
              .pb-safe {
                  padding-bottom: env(safe-area-inset-bottom, 16px);
              }
          `}</style>
        </div>
      )}
    </Modal>
  );
}
