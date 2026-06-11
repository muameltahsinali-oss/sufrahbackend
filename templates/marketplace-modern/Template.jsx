"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import MenuItemImage from "../../components/menu/MenuItemImage";
import { formatPrice } from "../_shared/utils/formatPrice";
import { useOrderTracker } from "../../components/menu/useOrderTracker";
import { menuApi } from "../../features/menu/menu.api";

// --- Icons ---
function MapPinIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>; }
function ChevronDownIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>; }
function BellIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>; }
function SearchIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>; }
function MicIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>; }
function HeartIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>; }
function ClockIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>; }
function StarIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }
function ArrowLeftIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>; }
function PlusIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>; }
function MinusIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>; }
function TrashIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>; }
function XIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>; }

// Bottom Nav Icons
function HomeNavIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function CompassIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>; }
function GridNavIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>; }
function ShoppingBagIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>; }
function UserIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function TagIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>; }
function FilterIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>; }
function StarNavIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }

const STAR_VALUES = [1, 2, 3, 4, 5];

function StarRow({ value, onPick }) {
  return (
    <div className="flex items-center gap-2 justify-center">
      {STAR_VALUES.map((n) => {
        const active = value >= n;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onPick(n)}
            className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl text-2xl transition-all duration-200 active:scale-90 ${
              active 
                ? "bg-yellow-400/20 text-yellow-500 shadow-sm border border-yellow-400/30 scale-105" 
                : "bg-gray-50 text-gray-300 hover:text-yellow-400 hover:bg-yellow-50/50 border border-gray-100"
            }`}
            aria-label={`star-${n}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}

function normalizeOptionId(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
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
    e?.stopPropagation();
    if (isBuilder) return;
    setFavorites(prev => {
      const idStr = String(itemId);
      const next = prev.includes(idStr) ? prev.filter(i => i !== idStr) : [...prev, idStr];
      try { window.localStorage.setItem(`safrah:fav:${menuId}`, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  return { favorites, toggleFav };
}

function useOnboarding(menuId, isBuilder) {
  const [show, setShow] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return false;
    try {
      return !window.localStorage.getItem(`safrah:onboard:${menuId}`);
    } catch {
      return false;
    }
  });

  const dismiss = () => {
    setShow(false);
    if (!isBuilder) {
      try { window.localStorage.setItem(`safrah:onboard:${menuId}`, "1"); } catch {}
    }
  };

  return { show, dismiss };
}

// ==============================================================
// PRODUCT DETAILS PAGE
// ==============================================================
function ProductDetailsPage({ item, runtime, primaryColor, onBack, onAdded, isFavorite, toggleFav, settings }) {
  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
  const optionOnlyGroups = optionGroups.filter((group) => (group.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter((group) => (group.kind ?? "option") === "preference");

  const [selectedMap, setSelectedMap] = useState(() => {
    const nextSelections = new Map();
    if (!item) return nextSelections;
    for (const group of optionGroups) {
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      if ((group.kind ?? "option") === "option" && min > 0) {
        nextSelections.set(String(group.id), (group.options ?? []).slice(0, min).map((opt) => Number(opt.id)));
      }
    }
    return nextSelections;
  });

  const [preferencesMap, setPreferencesMap] = useState(() => {
    const nextPreferences = {};
    if (!item) return nextPreferences;
    for (const group of optionGroups) {
      const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
      const inputType = group.preference_input_type ?? "single";
      if ((group.kind ?? "option") === "preference") {
        const key = String(group.preference_key ?? "").trim() || String(group.id);
        if (inputType !== "text" && min > 0) {
          nextPreferences[key] = (group.options ?? []).slice(0, min).map((opt) => String(opt.value ?? opt.id));
        } else {
          nextPreferences[key] = inputType === "text" ? "" : [];
        }
      }
    }
    return nextPreferences;
  });

  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  const selectedOptionIds = useMemo(() => {
    const ids = [];
    for (const arr of selectedMap.values()) ids.push(...arr);
    return [...new Set(ids)];
  }, [selectedMap]);

  const selectedOptions = useMemo(() => {
    if (!item) return [];
    return runtime?.resolveSelectedOptions?.(item, selectedOptionIds) ?? [];
  }, [item, runtime, selectedOptionIds]);

  const optionsPrice = selectedOptions.reduce((sum, opt) => sum + Number(opt.price_delta || 0), 0);
  const itemPrice = Number(item?.price || 0);
  const finalPrice = itemPrice + optionsPrice;
  const totalPrice = finalPrice * quantity;
  
  const contentsLines = useMemo(
    () => String(item?.contents ?? "").split("\n").map((line) => line.trim()).filter(Boolean),
    [item?.contents]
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

  async function handleAddToCart() {
    if (!item || !selectionValid || isAdding) return;
    setIsAdding(true);
    
    const key = runtime.buildLineKey(item.id, selectedOptionIds, preferencesMap);
    
    // Call addToCart quantity times
    for(let i=0; i<quantity; i++) {
       runtime?.addToCart?.(item.id, { optionIds: selectedOptionIds, preferences: preferencesMap });
    }

    setTimeout(() => {
      setIsAdding(false);
      onAdded?.();
    }, 300);
  }

  if (!item) return null;

  return (
    <div dir="rtl" className="fixed inset-0 bg-white z-[100] flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 text-right">
      <div className="relative w-full h-72 bg-gray-100 flex-shrink-0">
        <MenuItemImage
          item={item}
          categoryName={item.categoryName}
          className="h-full w-full object-cover"
          fallbackClassName="text-xl"
          fallbackText={item.name}
        />
        
        {/* Floating Headers */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
          <button onClick={onBack} className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform">
            <ArrowLeftIcon className="w-5 h-5 text-gray-900 scale-x-[-1]" />
          </button>
          <button onClick={(e) => toggleFav(item.id, e)} className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform">
            <HeartIcon className={`w-5 h-5 ${isFavorite ? "text-red-500 fill-red-500" : "text-gray-900"}`} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-32">
        <div className="p-5">
          <h1 className="text-3xl font-extrabold text-gray-900 leading-tight mb-2">{item.name}</h1>
          <div className="text-xl font-bold mb-4" style={{ color: primaryColor }}>
            {formatPrice(itemPrice, settings, "en")}
          </div>
          
          {item.description && (
            <p className="text-sm text-gray-500 leading-relaxed mb-6">{item.description}</p>
          )}

          {contentsLines.length > 0 && (
            <div className="mb-6 bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 mb-2">المكونات / المحتويات</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                {contentsLines.map((line, i) => <li key={i}>{line}</li>)}
              </ul>
            </div>
          )}

          {/* Customization Sections */}
          <div className="space-y-6">
            {optionOnlyGroups.map((group) => {
              const picked = new Set(selectedMap.get(String(group.id)) ?? []);
              const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
              const max = Math.max(1, Number(group.max_select ?? 1));
              const multi = max > 1;
              const required = min > 0;
              return (
                <section key={group.id} className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-lg font-bold text-gray-900">{group.name}</h3>
                    <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">
                      {required ? `مطلوب • اختر ${max}` : `اختياري • حد أقصى ${max}`}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(group.options ?? []).map((option) => {
                      const id = normalizeOptionId(option.id);
                      const checked = picked.has(id);
                      return (
                        <label key={option.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-colors cursor-pointer active:scale-[0.98] ${checked ? 'border-black bg-gray-50' : 'border-gray-200'}`}>
                          <div className="flex items-center gap-3">
                             <input type={multi ? "checkbox" : "radio"} checked={checked} onChange={(e) => pick(group, id, e.target.checked)} className="w-5 h-5 accent-black" />
                             <span className="font-semibold text-sm text-gray-900">{option.name}</span>
                          </div>
                          {Number(option.price_delta) > 0 && (
                            <span className="text-sm font-bold text-gray-500">+{formatPrice(option.price_delta, settings, "en")}</span>
                          )}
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
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-lg font-bold text-gray-900">{group.name}</h3>
                    <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">
                      {required ? "مطلوب" : "اختياري"}
                    </span>
                  </div>
                  {inputType === "text" ? (
                    <textarea 
                      value={String(preferencesMap[key] ?? "")}
                      onChange={(e) => setTextPreference(group, e.target.value)}
                      maxLength={Math.max(1, Number(group.preference_max_length ?? 250))}
                      placeholder="ملاحظات خاصة..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-sm outline-none focus:border-black transition-colors text-right"
                      rows={3}
                    />
                  ) : (
                    <div className="space-y-2">
                      {(group.options ?? []).map((option) => {
                        const optionValue = String(option.value ?? option.id);
                        const selectedValues = Array.isArray(preferencesMap[key]) ? preferencesMap[key] : [];
                        const checked = selectedValues.includes(optionValue);
                        return (
                          <label key={option.id} className={`flex items-center p-4 rounded-2xl border transition-colors cursor-pointer active:scale-[0.98] ${checked ? 'border-black bg-gray-50' : 'border-gray-200'}`}>
                             <div className="flex items-center gap-3 w-full">
                               <input type={inputType === "multi" ? "checkbox" : "radio"} checked={checked} onChange={() => togglePreferenceOption(group, option)} className="w-5 h-5 accent-black" />
                               <span className="font-semibold text-sm text-gray-900">{option.name}</span>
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

      {/* Footer Actions */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-gray-100 flex items-center gap-4 z-20 pb-safe">
        <div className="flex items-center justify-between bg-gray-100 rounded-full px-4 py-3 min-w-[120px]">
          <button disabled={quantity <= 1} onClick={() => setQuantity(q => Math.max(1, q-1))} className="text-gray-900 disabled:opacity-30 active:scale-90 p-1">
            <MinusIcon className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-base">{quantity}</span>
          <button onClick={() => setQuantity(q => q+1)} className="text-gray-900 active:scale-90 p-1">
            <PlusIcon className="w-5 h-5" />
          </button>
        </div>
        
        <button 
          disabled={!selectionValid || isAdding}
          onClick={handleAddToCart}
          className="flex-1 rounded-full py-4 px-6 font-extrabold text-white flex justify-between items-center shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
          style={{ backgroundColor: primaryColor }}
        >
          <span>{isAdding ? "جاري الإضافة..." : "إضافة إلى السلة"}</span>
          <span>{formatPrice(totalPrice, settings, "en")}</span>
        </button>
      </div>
    </div>
  );
}


const MARKETPLACE_DOCK_PAGES = [
  { id: "home", meta: { type: "home", icon: "home", visibility: "visible", navigation: true, navigationLabel: "الرئيسية", navigationOrder: 1 } },
  { id: "categories", meta: { type: "categories", icon: "grid", visibility: "visible", navigation: true, navigationLabel: "التصنيفات", navigationOrder: 2 } },
  { id: "offers", meta: { type: "offers", icon: "tag", visibility: "visible", navigation: true, navigationLabel: "التقييمات", navigationOrder: 3 } },
  { id: "favorites", meta: { type: "favorites", icon: "heart", visibility: "visible", navigation: true, navigationLabel: "المفضلة", navigationOrder: 4 } },
  { id: "cart", meta: { type: "cart", icon: "shopping-bag", visibility: "visible", navigation: true, navigationLabel: "السلة", navigationOrder: 5 } },
];

function normalizeDockPage(page) {
  if (page.id === "offers") {
    return {
      ...page,
      id: "reviews",
      meta: {
        ...page.meta,
        navigationLabel: page.meta?.navigationLabel || "التقييمات",
      },
    };
  }
  return page;
}

function resolveDockPages(settingsPages) {
  const rawPages = Array.isArray(settingsPages) ? settingsPages : [];
  const navPages = rawPages.filter((p) => p && p.meta?.navigation !== false);
  const source =
    navPages.length >= 2
      ? navPages
      : MARKETPLACE_DOCK_PAGES;
  return source
    .map(normalizeDockPage)
    .sort(
      (a, b) =>
        Number(a.meta?.navigationOrder || 0) - Number(b.meta?.navigationOrder || 0),
    );
}

export default function MarketplaceModernTemplate({ menu, categories, settings, runtime, builder }) {
  const primaryColor = settings.primaryColor || "#FF4500";
  const secondaryColor = settings.secondaryColor || "#FF8C00";
  const pages = useMemo(() => resolveDockPages(settings.pages), [settings.pages]);
  const logoUrl = menu?.settings?.logo || settings?.logo || menu?.logo;
  
  // App State
  const [history, setHistory] = useState(["home"]);
  const activePage = history[history.length - 1] || "home";
  
  const [globalSearch, setGlobalSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const { favorites, toggleFav } = useFavorites(menu?.id, !!builder);
  const { show: showOnboarding, dismiss: dismissOnboarding } = useOnboarding(menu?.id, !!builder);

  // Live order status tracking in background
  const tracker = useOrderTracker({
    menuId: menu?.id,
    orderId: runtime?.lastOrderId,
    initialStatus: runtime?.lastOrderStatus,
    setOrderStatus: runtime?.setLastOrderStatus,
    sheetOpen: true, // Always poll in background if order is active
  });

  const [unreadNotifications, setUnreadNotifications] = useState(false);

  // Rated order state
  const [showRatingPopup, setShowRatingPopup] = useState(false);

  // General Review states
  const [generalRestaurantRating, setGeneralRestaurantRating] = useState(0);
  const [generalServiceRating, setGeneralServiceRating] = useState(0);
  const [generalComment, setGeneralComment] = useState("");
  const [submittingGeneral, setSubmittingGeneral] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [generalSuccess, setGeneralSuccess] = useState(false);

  // Popup Review states
  const [popupRestaurantRating, setPopupRestaurantRating] = useState(0);
  const [popupServiceRating, setPopupServiceRating] = useState(0);
  const [popupComment, setPopupComment] = useState("");
  const [popupSubmitting, setPopupSubmitting] = useState(false);
  const [popupError, setPopupError] = useState("");

  // Compile dynamic notifications list based on tracker.status history
  const dynamicNotifications = useMemo(() => {
    if (builder || !runtime?.lastOrderId || !tracker.status) return [];

    let activeStatuses = [];
    if (tracker.status === "cancelled") {
      activeStatuses = ["cancelled", "sent"];
    } else {
      const allOrdered = ["sent", "accepted", "preparing", "ready", "done"];
      const currentIndex = allOrdered.indexOf(tracker.status);
      if (currentIndex !== -1) {
        activeStatuses = allOrdered.slice(0, currentIndex + 1).reverse();
      } else {
        activeStatuses = [tracker.status];
      }
    }

    const messages = {
      sent: { title: "تم إرسال الطلب", message: "تم إرسال طلبك بنجاح وجاري مراجعته من قبل المطعم.", emoji: "📝", bgClass: "bg-blue-400/10 text-blue-500" },
      accepted: { title: "تم قبول الطلب", message: "تم قبول طلبك من قبل المطعم وهو الآن بانتظار التحضير.", emoji: "👍", bgClass: "bg-indigo-400/10 text-indigo-500" },
      preparing: { title: "طلبك قيد التحضير", message: "طلبك قيد التحضير في المطبخ الآن.", emoji: "🍳", bgClass: "bg-amber-400/10 text-amber-500" },
      ready: { title: "طلبك جاهز للتسليم", message: "طلبك جاهز للتسليم الآن! بالهناء والشفاء.", emoji: "🛍️", bgClass: "bg-teal-400/10 text-teal-500" },
      done: { title: "تم تسليم الطلب", message: "تم تسليم الطلب بنجاح. شكراً لطلبك!", emoji: "🎉", bgClass: "bg-emerald-400/10 text-emerald-500" },
      cancelled: { title: "تم إلغاء الطلب", message: "للأسف، تم إلغاء طلبك من قبل المطعم.", emoji: "❌", bgClass: "bg-red-400/10 text-red-500" },
    };

    return activeStatuses.map((status) => {
      const info = messages[status] || { title: "تحديث حالة الطلب", message: "حالة طلبك الحالية: " + status, emoji: "🔔", bgClass: "bg-yellow-400/10 text-yellow-500" };
      let timeStr = "";
      if (runtime?.lastOrderPlacedAt) {
        const baseDate = new Date(runtime.lastOrderPlacedAt);
        const minutesOffset = {
          sent: 0,
          accepted: 2,
          preparing: 5,
          ready: 15,
          done: 25,
          cancelled: 1,
        };
        const offset = minutesOffset[status] || 0;
        const statusTime = new Date(baseDate.getTime() + offset * 60 * 1000);
        const finalTime = statusTime.getTime() > Date.now() ? new Date() : statusTime;
        timeStr = finalTime.toLocaleTimeString("ar-EG", { hour: '2-digit', minute: '2-digit' });
      } else {
        timeStr = "الآن";
      }

      return {
        id: status,
        title: info.title,
        message: info.message,
        emoji: info.emoji,
        bgClass: info.bgClass,
        time: timeStr,
      };
    });
  }, [tracker.status, runtime?.lastOrderId, runtime?.lastOrderPlacedAt, builder]);

  // Handle unread notification indicator based on tracker.status changes
  useEffect(() => {
    if (builder || !tracker.status || !menu?.id) return;
    try {
      const lastViewed = window.localStorage.getItem(`safrah:last_viewed_status:${menu.id}`);
      if (lastViewed !== tracker.status) {
        setUnreadNotifications(true);
      } else {
        setUnreadNotifications(false);
      }
    } catch {}
  }, [tracker.status, menu?.id, builder]);

  // Track status transitions to open rating popup
  useEffect(() => {
    if (builder || !tracker.status || !menu?.id) return;

    // Show rating popup when order is "done" (delivered/completed)
    if (tracker.status === "done" && runtime?.lastOrderId) {
      try {
        const lastRatedOrderId = window.localStorage.getItem(`safrah:rated_order:${menu.id}`);
        if (lastRatedOrderId !== String(runtime.lastOrderId)) {
          setShowRatingPopup(true);
        }
      } catch {}
    }
  }, [tracker.status, runtime?.lastOrderId, menu?.id, builder]);

  const handleSubmitOrderRating = async () => {
    setPopupError("");
    if (popupRestaurantRating < 1 || popupServiceRating < 1) {
      setPopupError("يرجى اختيار عدد النجوم للتقييم");
      return;
    }
    setPopupSubmitting(true);
    try {
      await menuApi.submitPublicRating({
        menu_id: Number(menu?.id),
        restaurant_rating: popupRestaurantRating,
        service_rating: popupServiceRating,
        comment: popupComment.trim() || undefined,
        source: `marketplace-modern:order:${runtime?.lastOrderId}`,
      });
      
      // Save that this order was rated
      if (runtime?.lastOrderId) {
        try { window.localStorage.setItem(`safrah:rated_order:${menu.id}`, String(runtime.lastOrderId)); } catch {}
      }
      setShowRatingPopup(false);
      // Clear ratings
      setPopupRestaurantRating(0);
      setPopupServiceRating(0);
      setPopupComment("");
    } catch (err) {
      setPopupError(err?.message || "حدث خطأ أثناء إرسال التقييم");
    } finally {
      setPopupSubmitting(false);
    }
  };

  const handleSkipOrderRating = () => {
    if (runtime?.lastOrderId) {
      try { window.localStorage.setItem(`safrah:rated_order:${menu.id}`, String(runtime.lastOrderId)); } catch {}
    }
    setShowRatingPopup(false);
  };

  const handleSubmitGeneralRating = async () => {
    setGeneralError("");
    if (generalRestaurantRating < 1 || generalServiceRating < 1) {
      setGeneralError("يرجى اختيار التقييم بالنجوم");
      return;
    }
    setSubmittingGeneral(true);
    try {
      await menuApi.submitPublicRating({
        menu_id: Number(menu?.id),
        restaurant_rating: generalRestaurantRating,
        service_rating: generalServiceRating,
        comment: generalComment.trim() || undefined,
        source: "marketplace-modern:general",
      });
      setGeneralSuccess(true);
      setGeneralRestaurantRating(0);
      setGeneralServiceRating(0);
      setGeneralComment("");
    } catch (err) {
      setGeneralError(err?.message || "حدث خطأ أثناء إرسال التقييم");
    } finally {
      setSubmittingGeneral(false);
    }
  };

  const navigateTo = (pageId) => {
    setHistory(prev => [...prev, pageId]);
    setCategorySearch(""); // clear category search on navigation
  };
  
  const navigateBack = () => {
    setHistory(prev => prev.length > 1 ? prev.slice(0, -1) : prev);
  };
  
  const handleDockNav = (pageId) => {
    setHistory([pageId]); // Reset stack on main tab navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Flatten items
  const allItems = useMemo(() => {
    return categories?.flatMap(c => c.items?.map(i => ({...i, categoryName: c.name, optionGroups: i.optionGroups || i.option_groups})) || []) || [];
  }, [categories]);

  // Derived Helpers
  const getItemMeta = (id) => {
    const num = id ? id.toString().charCodeAt(0) : 0;
    const rating = (4.0 + (num % 10) * 0.1).toFixed(1);
    const reviews = 100 + (num * 13 % 400);
    const time = 15 + (num % 30);
    return { rating, reviews, time };
  };

  // Global search items
  const filteredHomeItems = useMemo(() => {
    if (!globalSearch.trim()) return allItems;
    const q = globalSearch.toLowerCase();
    return allItems.filter(i => i.name.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q));
  }, [allItems, globalSearch]);

  const renderProductCard = (item, i) => {
    const { rating, reviews, time } = getItemMeta(item.id);
    const isFav = favorites.includes(String(item.id));
    return (
      <div 
        key={i} 
        className="w-full sm:w-64 flex-shrink-0 flex flex-col cursor-pointer group active:scale-95 transition-transform"
        onClick={() => navigateTo(`product:${item.id}`)}
      >
        <div className="w-full h-44 relative rounded-[24px] overflow-hidden bg-gray-200 mb-3 shadow-sm">
          <MenuItemImage
            item={item}
            categoryName={item.categoryName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            fallbackClassName="px-4"
            fallbackText={item.name}
          />
          
          <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-full flex items-center gap-1 shadow-sm">
            <ClockIcon className="w-3 h-3 text-gray-900" />
            <span className="text-[11px] font-bold text-gray-900">{time} دقيقة</span>
          </div>

          <button onClick={(e) => toggleFav(item.id, e)} className="absolute top-3 right-3 bg-white/95 backdrop-blur-md p-2 rounded-full shadow-sm active:scale-90 transition-transform">
            <HeartIcon className={`w-4 h-4 ${isFav ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
          </button>
        </div>
        
        <div className="flex flex-col px-1">
          <div className="flex justify-between items-start mb-1 gap-2">
            <h4 className="font-extrabold text-gray-900 text-base leading-tight truncate">{item.name}</h4>
            <div className="flex items-center gap-1 text-gray-900 text-xs font-bold shrink-0">
              <StarIcon className="w-3.5 h-3.5 text-yellow-500" />
              {rating}
              <span className="text-gray-400 font-normal text-[10px]">({reviews})</span>
            </div>
          </div>
          <p className="text-xs font-semibold text-gray-500 truncate mb-2">{item.description || item.categoryName}</p>
          <div className="flex items-center justify-between mt-auto">
            <span className="text-[11px] font-bold text-gray-400">توصيل مجاني</span>
            <div className="bg-black text-white px-3 py-1.5 rounded-full text-sm font-extrabold shadow-md">
              {formatPrice(item.price, settings, "en")}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCompactCard = (item, i) => {
    const { rating, reviews, time } = getItemMeta(item.id);
    const isFav = favorites.includes(String(item.id));
    return (
      <div
        key={i}
        className="w-36 flex-shrink-0 flex flex-col cursor-pointer group active:scale-95 transition-transform"
        onClick={() => navigateTo(`product:${item.id}`)}
      >
        <div className="w-full h-32 relative rounded-[18px] overflow-hidden bg-gray-200 mb-2 shadow-sm">
          <MenuItemImage
            item={item}
            categoryName={item.categoryName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            fallbackClassName="px-2 text-xs"
            fallbackText={item.name}
          />
          <button onClick={(e) => toggleFav(item.id, e)} className="absolute top-2 right-2 bg-white/95 backdrop-blur-md p-1.5 rounded-full shadow-sm active:scale-90 transition-transform">
            <HeartIcon className={`w-3 h-3 ${isFav ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
          </button>
        </div>
        <div className="flex flex-col px-0.5">
          <h4 className="font-extrabold text-gray-900 text-sm leading-tight truncate mb-0.5">{item.name}</h4>
          <div className="flex items-center gap-1 mb-1.5">
            <StarIcon className="w-3 h-3 text-yellow-500" />
            <span className="text-[11px] font-bold text-gray-700">{rating}</span>
          </div>
          <div className="bg-black text-white px-2.5 py-1 rounded-full text-xs font-extrabold shadow-md self-start">
            {formatPrice(item.price, settings, "en")}
          </div>
        </div>
      </div>
    );
  };

  const renderHomePage = () => {
    return (
      <div className="flex flex-col gap-6 p-4">
        {/* Top Header */}
        <div className="relative flex items-center justify-between pt-2">
          {settings?.googleMapLink ? (
            <a
              href={settings.googleMapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 cursor-pointer max-w-[40%] hover:opacity-80"
            >
              <MapPinIcon className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
              <span className="font-bold text-sm tracking-tight truncate">
                {settings?.extras?.restaurantLocation || menu?.settings?.location || menu?.settings?.address || "موقع المطعم"}
              </span>
              <ChevronDownIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            </a>
          ) : (
            <div className="flex items-center gap-1 cursor-pointer max-w-[40%]">
              <MapPinIcon className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
              <span className="font-bold text-sm tracking-tight truncate">
                {settings?.extras?.restaurantLocation || menu?.settings?.location || menu?.settings?.address || "موقع المطعم"}
              </span>
              <ChevronDownIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            </div>
          )}

          {/* Logo in the center */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-10 flex items-center justify-center">
            {logoUrl ? (
              <img src={resolveAssetUrl(logoUrl)} alt={menu?.name} className="h-10 max-w-[100px] object-contain" />
            ) : (
              <span className="font-black text-lg tracking-tight" style={{ color: primaryColor }}>
                {menu?.name}
              </span>
            )}
          </div>

          <div 
            className="relative cursor-pointer hover:bg-gray-100 p-2 rounded-full transition-colors" 
            onClick={() => {
              setShowNotifications(true);
              setUnreadNotifications(false);
              if (tracker.status && menu?.id) {
                try {
                  window.localStorage.setItem(`safrah:last_viewed_status:${menu.id}`, tracker.status);
                } catch {}
              }
            }}
          >
            <BellIcon className="w-6 h-6 text-gray-900" />
            {unreadNotifications && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-2 border-white rounded-full" style={{ backgroundColor: primaryColor }}></span>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative z-10">
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
            <SearchIcon className="w-5 h-5" />
          </div>
          <input 
            type="text" 
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder={`بحث في ${menu?.name || "القائمة"}...`}
            className="w-full bg-white rounded-full pr-12 pl-12 py-3.5 text-sm font-semibold shadow-sm border border-gray-100 focus:outline-none focus:ring-2 focus:border-transparent transition-all text-right"
            style={{ '--tw-ring-color': primaryColor }}
          />
          {globalSearch ? (
             <button onClick={() => setGlobalSearch("")} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <XIcon className="w-4 h-4" />
             </button>
          ) : (
            <button className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              <FilterIcon className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {globalSearch ? (
          <div className="pb-6">
            <h3 className="text-xl font-extrabold text-gray-900 mb-4">نتائج البحث</h3>
            {filteredHomeItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filteredHomeItems.map((item, i) => renderProductCard(item, i))}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400 font-semibold text-sm">{`لا توجد نتائج لـ "${globalSearch}".`}</div>
            )}
          </div>
        ) : (
          <>
            {/* Promotions Carousel */}
            {settings?.extras?.bannerEnabled !== false && settings?.extras?.bannerEnabled !== "false" && (
              <div 
                className="relative rounded-[28px] p-6 text-white overflow-hidden shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
              >
                <div className="relative z-10 w-2/3">
                  <span className="inline-block bg-white/20 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider text-white mb-3 shadow-sm">
                    {settings?.extras?.bannerBadge || "عرض خاص"}
                  </span>
                  <h3 className="text-2xl font-black leading-tight mb-4 drop-shadow-sm whitespace-pre-line">
                    {settings?.extras?.bannerTitle || "خصم 50% على طلبك الأول!"}
                  </h3>
                  <button className="bg-black text-white text-xs font-extrabold px-5 py-2.5 rounded-full shadow-lg">
                    {settings?.extras?.bannerButtonText || "اطلب الآن"}
                  </button>
                </div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 text-8xl opacity-90 -rotate-12 drop-shadow-2xl -translate-x-4">
                  {settings?.extras?.bannerEmoji || "🍔"}
                </div>
              </div>
            )}

            {/* Horizontal Category Rail */}
            <div>
              <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 scrollbar-hide">
                {categories?.map((cat, i) => (
                  <div 
                    key={i} 
                    className="flex-shrink-0 flex flex-col items-center gap-2 cursor-pointer group" 
                    onClick={() => navigateTo(`category:${cat.id}`)}
                  >
                    <div className="w-16 h-16 rounded-[22px] bg-white overflow-hidden shadow-sm border border-gray-100 flex items-center justify-center p-2 group-active:scale-90 transition-transform">
                      {cat.image ? (
                        <img src={resolveAssetUrl(cat.image)} alt="" className="w-full h-full object-contain drop-shadow-sm" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold text-xs uppercase text-center break-words">{cat.name.slice(0, 3)}</div>
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-gray-700 text-center w-16 truncate px-1">{cat.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Picks Section */}
            <div className="pb-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">اخترنا لك</h3>
                <span onClick={() => handleDockNav("categories")} className="text-xs font-extrabold px-3 py-1 bg-gray-100 text-gray-600 rounded-full cursor-pointer hover:bg-gray-200 transition-colors">عرض الكل</span>
              </div>
              
              <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 scrollbar-hide">
                {allItems.slice(0, 6).map((item, i) => renderProductCard(item, i))}
              </div>
            </div>

            {/* Per-Category Sections */}
            {categories?.filter(cat => cat.items?.length > 0).map((cat) => (
              <div key={cat.id} className="pb-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {cat.image && (
                      <div className="w-8 h-8 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        <img src={resolveAssetUrl(cat.image)} alt="" className="w-full h-full object-contain" />
                      </div>
                    )}
                    <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">{cat.name}</h3>
                  </div>
                  <span
                    onClick={() => navigateTo(`category:${cat.id}`)}
                    className="text-xs font-extrabold px-3 py-1 rounded-full cursor-pointer hover:opacity-80 transition-colors text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    عرض الكل
                  </span>
                </div>
                <div className="flex overflow-x-auto gap-3 pb-4 -mx-4 px-4 scrollbar-hide">
                  {(cat.items || []).slice(0, 8).map((item, i) => renderCompactCard({...item, optionGroups: item.optionGroups || item.option_groups, categoryName: cat.name}, i))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    );
  };

  const renderCategoryPage = (categoryId) => {
    const category = categories?.find(c => String(c.id) === categoryId);
    if (!category) return renderHomePage();

    const items = category.items || [];
    const filteredItems = categorySearch.trim() 
      ? items.filter(i => i.name.toLowerCase().includes(categorySearch.toLowerCase()))
      : items;

    return (
      <div dir="rtl" className="fixed inset-0 bg-white z-[60] flex flex-col animate-in slide-in-from-bottom duration-300 overflow-hidden text-right">
        {/* Category Header */}
        <div className="relative h-48 bg-gray-900 flex-shrink-0">
           {category.image ? (
             <img src={resolveAssetUrl(category.image)} alt="" className="w-full h-full object-cover opacity-60" />
           ) : (
             <div className="w-full h-full bg-gradient-to-tr from-gray-800 to-gray-600"></div>
           )}
           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
           
           <div className="absolute top-4 right-4">
             <button onClick={navigateBack} className="w-10 h-10 bg-black/40 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-black/60 transition-colors">
               <ArrowLeftIcon className="w-5 h-5 scale-x-[-1]" />
             </button>
           </div>
           
           <div className="absolute bottom-4 left-4 right-4 text-white text-right">
             <h1 className="text-3xl font-black mb-1 tracking-tight">{category.name}</h1>
             <p className="text-sm font-medium text-gray-300">{items.length} وجبة متوفرة</p>
           </div>
        </div>

        {/* Category Rail Selector */}
        <div className="flex overflow-x-auto gap-3 px-4 py-4 scrollbar-hide border-b border-gray-100 bg-white shadow-sm flex-shrink-0 z-10">
          {categories?.map((cat) => (
            <button 
              key={cat.id} 
              onClick={() => navigateTo(`category:${cat.id}`)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-colors ${String(cat.id) === categoryId ? 'bg-black text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Category Content */}
        <div className="flex-1 overflow-y-auto p-4 pb-24">
           <div className="relative mb-6">
             <SearchIcon className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
             <input 
               type="text" 
               placeholder={`البحث في ${category.name}...`}
               value={categorySearch}
               onChange={(e) => setCategorySearch(e.target.value)}
               className="w-full bg-gray-50 border border-gray-100 rounded-2xl pr-12 pl-4 py-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-gray-200 transition-shadow text-right"
             />
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
             {filteredItems.map((item, i) => renderProductCard(item, i))}
           </div>
           
           {filteredItems.length === 0 && (
              <div className="text-center py-12 text-gray-400 font-semibold text-sm">
                لم يتم العثور على وجبات في هذا القسم.
              </div>
            )}
        </div>
      </div>
    );
  };

  const renderCategoriesList = () => {
    return (
      <div className="p-4 pb-20">
        <h2 className="text-2xl font-black mb-6 tracking-tight text-gray-900">استكشف القائمة</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories?.map((cat, i) => (
            <div key={i} className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden flex flex-col cursor-pointer active:scale-[0.98] transition-transform group" onClick={() => navigateTo(`category:${cat.id}`)}>
              <div className="h-32 bg-gray-100 relative p-4 flex items-center justify-center">
                 {cat.image ? (
                   <img src={resolveAssetUrl(cat.image)} alt="" className="w-3/4 h-3/4 object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold text-sm uppercase">{cat.name}</div>
                 )}
              </div>
              <div className="p-4 text-center border-t border-gray-50">
                <span className="font-extrabold text-sm text-gray-800 tracking-wide truncate block">{cat.name}</span>
                <span className="text-[11px] font-bold text-gray-400 block mt-0.5">{cat.items?.length || 0} وجبة</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFavoritesPage = () => {
    const favItems = allItems.filter(i => favorites.includes(String(i.id)));
    return (
      <div className="p-4 pb-20">
        <h2 className="text-2xl font-black mb-6 tracking-tight text-gray-900">المفضلة</h2>
        {favItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
             {favItems.map((item, i) => renderProductCard(item, i))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 gap-4 px-6 pt-20">
             <HeartIcon className="w-16 h-16 text-gray-200" />
             <p className="text-sm font-semibold text-gray-500 leading-relaxed">لم تقم بإضافة أي وجبة إلى المفضلة بعد.<br/>احفظ وجباتك المفضلة هنا!</p>
             <button onClick={() => handleDockNav("home")} className="mt-4 px-6 py-3 rounded-full font-bold text-white shadow-lg active:scale-95 transition-transform" style={{ backgroundColor: primaryColor }}>
               ابدأ الاستكشاف
             </button>
          </div>
        )}
      </div>
    );
  };
  
  const renderCartPage = () => {
    const lines = runtime?.cartLines || [];
    const total = runtime?.cartTotal || 0;
    
    return (
      <div className="p-4 pb-32 h-full flex flex-col bg-gray-50">
        <h2 className="text-2xl font-black mb-6 tracking-tight text-gray-900">طلبك</h2>
        {lines.length > 0 ? (
          <div className="space-y-4">
             {lines.map((line) => (
               <div key={line.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4">
                 <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                    <MenuItemImage
                      item={line.item}
                      categoryName={line.item.categoryName}
                      className="h-full w-full object-cover"
                    />
                 </div>
                 <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-gray-900 leading-tight">{line.item.name}</h4>
                      {line.optionSelections?.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                           {line.optionSelections.map(o => o.name).join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                       <span className="font-extrabold text-sm" style={{ color: primaryColor }}>{formatPrice(line.unitPrice, settings, "en")}</span>
                       <div className="flex items-center bg-gray-100 rounded-full px-2 py-1 gap-3">
                         <button onClick={() => runtime?.setQty?.(line.id, line.quantity - 1)} className="text-gray-600 p-1 active:scale-90"><MinusIcon className="w-3 h-3"/></button>
                         <span className="text-xs font-bold">{line.quantity}</span>
                         <button onClick={() => runtime?.setQty?.(line.id, line.quantity + 1)} className="text-gray-600 p-1 active:scale-90"><PlusIcon className="w-3 h-3"/></button>
                       </div>
                    </div>
                 </div>
               </div>
             ))}
             
             <div className="mt-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
               <div className="flex justify-between items-center mb-3 text-sm font-bold text-gray-500">
                 <span>المجموع الفرعي</span>
                 <span>{formatPrice(total, settings, "en")}</span>
               </div>
               <div className="flex justify-between items-center text-lg font-black text-gray-900">
                 <span>المجموع الكلي</span>
                 <span style={{ color: primaryColor }}>{formatPrice(total, settings, "en")}</span>
               </div>
             </div>

             <button 
               onClick={() => runtime?.setCheckoutOpen?.(true)}
               className="w-full py-4 rounded-full font-black text-white shadow-lg active:scale-95 transition-transform mt-4 text-center"
               style={{ backgroundColor: primaryColor }}
             >
               إتمام الطلب
             </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 gap-4 px-6 pt-20">
             <ShoppingBagIcon className="w-16 h-16 text-gray-200" />
             <p className="text-sm font-semibold text-gray-500">سلة المشتريات فارغة حالياً.</p>
             <button onClick={() => handleDockNav("home")} className="mt-4 px-8 py-3.5 rounded-full font-bold text-white shadow-lg active:scale-95 transition-transform" style={{ backgroundColor: primaryColor }}>
               ابدأ الطلب
             </button>
          </div>
        )}
      </div>
    );
  };

  const renderReviewsPage = () => {
    return (
      <div className="p-5 pb-24 min-h-full flex flex-col bg-gray-50/50">
        <h2 className="text-2xl font-black mb-2 tracking-tight text-gray-900">تقييم المطعم</h2>
        <p className="text-xs font-semibold text-gray-400 mb-6 text-right">رأيك يساعدنا على تحسين وتطوير خدماتنا ومأكولاتنا بشكل مستمر</p>
        
        {generalSuccess ? (
          <div className="flex-1 bg-white border border-gray-100 rounded-[28px] p-6 shadow-sm flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center text-3xl mb-4">
              ❤️
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-1">شكراً جزيلاً لتقييمك!</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">تم استلام تقييمك بنجاح. نحن نقدر وقتك وملاحظاتك القيمة وسنعمل بها دائماً.</p>
            <button 
              onClick={() => setGeneralSuccess(false)}
              className="px-6 py-2.5 rounded-full font-bold text-white text-xs shadow-md active:scale-95 transition-transform"
              style={{ backgroundColor: primaryColor }}
            >
              تقديم تقييم آخر
            </button>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-[28px] p-5 shadow-sm space-y-6">
            <div className="space-y-4">
              <div className="bg-gray-50/60 rounded-2xl p-4 border border-gray-100/50">
                <div className="text-xs font-black text-gray-400 mb-3 text-center uppercase tracking-wider">ما هو تقييمك للمطعم والوجبات؟</div>
                <StarRow value={generalRestaurantRating} onPick={setGeneralRestaurantRating} />
              </div>
              <div className="bg-gray-50/60 rounded-2xl p-4 border border-gray-100/50">
                <div className="text-xs font-black text-gray-400 mb-3 text-center uppercase tracking-wider">ما هو تقييمك لسرعة وجودة الخدمة؟</div>
                <StarRow value={generalServiceRating} onPick={setGeneralServiceRating} />
              </div>
            </div>

            <div>
              <div className="text-xs font-black text-gray-400 mb-2 mr-1">اكتب تعليقك أو ملاحظاتك هنا:</div>
              <textarea
                value={generalComment}
                onChange={(e) => setGeneralComment(e.target.value)}
                placeholder="اكتب ملاحظاتك لمساعدتنا في التطوير..."
                maxLength={1000}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm outline-none focus:border-black focus:bg-white transition-all text-right resize-none min-h-[120px]"
                rows={4}
              />
            </div>

            {generalError && (
              <div className="text-red-500 text-xs font-bold text-center">{generalError}</div>
            )}

            <button
              disabled={submittingGeneral}
              onClick={handleSubmitGeneralRating}
              className="w-full py-4 rounded-full font-black text-white shadow-lg active:scale-95 transition-transform text-center flex items-center justify-center gap-2"
              style={{ backgroundColor: primaryColor }}
            >
              {submittingGeneral ? "جاري الإرسال..." : "إرسال التقييم"}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderActiveView = () => {
    if (activePage.startsWith("product:")) {
      const itemId = activePage.split(":")[1];
      const item = allItems.find(i => String(i.id) === itemId);
      return <ProductDetailsPage 
               key={itemId}
               item={item} 
               runtime={runtime} 
               primaryColor={primaryColor} 
               settings={settings}
               isFavorite={favorites.includes(itemId)}
               toggleFav={toggleFav}
               onBack={navigateBack}
               onAdded={navigateBack} 
             />;
    }
    if (activePage.startsWith("category:")) {
      return renderCategoryPage(activePage.split(":")[1]);
    }
    switch (activePage) {
      case "home": return renderHomePage();
      case "categories": return renderCategoriesList();
      case "reviews": return renderReviewsPage();
      case "favorites": return renderFavoritesPage();
      case "cart": return renderCartPage();
      default: return renderHomePage();
    }
  };

  // Onboarding Screen
  if (showOnboarding) {
    return (
      <div dir="rtl" className="absolute inset-0 bg-white z-[100] flex flex-col animate-in fade-in duration-500 text-right">
         <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden shadow-inner border border-gray-200 p-2">
              {menu?.settings?.logo ? (
                 <img src={resolveAssetUrl(menu.settings.logo)} alt="" className="w-full h-full object-contain" />
              ) : (
                 <span className="text-4xl">🍔</span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900 mb-2 leading-tight">مرحباً بك في<br/><span style={{ color: primaryColor }}>{menu?.name || "مطعمنا"}</span></h1>
              <p className="text-gray-500 font-medium">اكتشف ألذ وجباتنا واحصل عليها بأسرع وقت.</p>
            </div>
         </div>
         <div className="p-8 pb-12">
            <button 
              onClick={dismissOnboarding}
              className="w-full py-4 rounded-full font-black text-white shadow-xl active:scale-95 transition-all"
              style={{ backgroundColor: primaryColor }}
            >
              ابدأ الاستكشاف
            </button>
         </div>
      </div>
    );
  }

  // Count cart badge
  const cartItemCount = runtime?.cartCount || 0;

  return (
    <div dir="rtl" className="relative w-full h-full flex flex-col font-sans select-none bg-white text-gray-900 overflow-hidden text-right">
      
      {/* Scrollable Main Content Area */}
      <div className="flex-1 overflow-y-auto scrollbar-hide pb-24">
        {renderActiveView()}
      </div>

      {/* Notifications Overlay */}
      {showNotifications && (
        <div dir="rtl" className="fixed inset-0 z-[110] flex flex-col justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-300 text-right">
          <div className="absolute inset-0" onClick={() => setShowNotifications(false)}></div>
          <div className="relative bg-white rounded-t-[32px] p-6 flex flex-col h-2/3 animate-in slide-in-from-bottom duration-300 shadow-2xl">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6"></div>
            <div className="flex justify-between items-center mb-6 flex-shrink-0">
              <h2 className="text-2xl font-black tracking-tight text-gray-900">الإشعارات</h2>
              <button onClick={() => setShowNotifications(false)} className="p-2 bg-gray-100 rounded-full active:scale-90 transition-transform">
                <XIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pb-6 scrollbar-hide">
              {dynamicNotifications.length > 0 ? (
                dynamicNotifications.map((n) => (
                  <div key={n.id} className="bg-gray-50 border border-gray-100/50 rounded-2xl p-4 flex gap-3 items-start animate-in slide-in-from-bottom-2 duration-300">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${n.bgClass || 'bg-yellow-400/10 text-yellow-500'}`}>
                      {n.emoji || "🔔"}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-extrabold text-sm text-gray-900">{n.title}</span>
                        <span className="text-[10px] font-bold text-gray-400">{n.time}</span>
                      </div>
                      <p className="text-xs font-semibold text-gray-500 leading-relaxed text-right">{n.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 gap-4">
                  <BellIcon className="w-16 h-16 text-gray-200" />
                  <p className="text-sm font-semibold text-gray-500">لا توجد إشعارات جديدة حالياً.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Dock Bottom Navigation */}
      {pages.length > 0 && !activePage.startsWith("product:") && !activePage.startsWith("category:") && (
        <div className={`${builder ? 'absolute' : 'fixed'} bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-40 flex justify-center animate-in slide-in-from-bottom-8 duration-300`}>
          <div className="bg-black text-white px-2 py-2 rounded-[32px] flex items-center justify-between gap-1 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] border border-gray-800 w-full backdrop-blur-xl bg-black/90">
            {pages.map((p) => {
              const navIconMap = {
                home: HomeNavIcon,
                categories: GridNavIcon,
                reviews: StarNavIcon,
                favorites: HeartIcon,
                cart: ShoppingBagIcon,
              };
              
              const ActualIcon = navIconMap[p.id] || CompassIcon;

              const isActive = activePage === p.id;
              
              if (isActive) {
                return (
                  <button 
                    key={p.id}
                    type="button"
                    onClick={() => handleDockNav(p.id)}
                    className="flex items-center gap-2 px-5 py-3 rounded-full transition-all duration-300 ease-out"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <ActualIcon className="w-5 h-5 text-white" />
                    <span className="text-sm font-bold tracking-wide text-white">
                      {p.id === "home" ? "الرئيسية" : p.id === "categories" ? "التصنيفات" : p.id === "reviews" ? "التقييمات" : p.id === "favorites" ? "المفضلة" : p.id === "cart" ? "السلة" : p.meta?.navigationLabel}
                    </span>
                  </button>
                );
              }

              return (
                <button 
                  key={p.id}
                  type="button"
                  onClick={() => handleDockNav(p.id)}
                  className="relative flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ease-out active:scale-90 hover:bg-white/10"
                >
                  <ActualIcon className="w-5 h-5 text-gray-400" />
                  {p.id === "cart" && cartItemCount > 0 && (
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-black"></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {/* Rating Popup Modal */}
      {showRatingPopup && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div dir="rtl" className="bg-white rounded-[32px] p-6 max-w-sm w-full shadow-2xl flex flex-col items-center text-center animate-in scale-in duration-300">
            <span className="text-5xl mb-4">🎉</span>
            <h3 className="text-xl font-black text-gray-900 mb-2">طلبك جاهز وتم تسليمه!</h3>
            <p className="text-sm text-gray-500 mb-6">يسعدنا جداً معرفة رأيك في الوجبات وجودة الخدمة</p>
            
            <div className="w-full space-y-4 mb-6">
              <div>
                <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">تقييم المطعم</div>
                <StarRow value={popupRestaurantRating} onPick={setPopupRestaurantRating} />
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">تقييم الخدمة</div>
                <StarRow value={popupServiceRating} onPick={setPopupServiceRating} />
              </div>
            </div>

            <textarea
              value={popupComment}
              onChange={(e) => setPopupComment(e.target.value)}
              placeholder="اكتب تعليقك هنا (اختياري)..."
              maxLength={500}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-3 text-sm mb-6 outline-none focus:border-black focus:bg-white transition-colors resize-none text-right min-h-[80px]"
              rows={3}
            />

            {popupError && <div className="text-red-500 text-xs mb-4 font-bold">{popupError}</div>}

            <div className="flex gap-3 w-full">
              <button
                disabled={popupSubmitting}
                onClick={handleSubmitOrderRating}
                className="flex-1 py-3.5 rounded-full font-bold text-white text-sm shadow-md active:scale-95 transition-transform disabled:opacity-40"
                style={{ backgroundColor: primaryColor }}
              >
                {popupSubmitting ? "جاري الإرسال..." : "إرسال التقييم"}
              </button>
              <button
                disabled={popupSubmitting}
                onClick={handleSkipOrderRating}
                className="px-6 py-3.5 rounded-full font-bold bg-gray-100 text-gray-600 text-sm hover:bg-gray-200 active:scale-95 transition-transform"
              >
                تخطي
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
