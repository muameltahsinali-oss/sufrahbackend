"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import { useOrderTracker } from "../../components/menu/useOrderTracker";
import { menuApi } from "../../features/menu/menu.api";

// ─────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────
const Icon = ({ d, ...p }) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const SearchIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const HeartIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const StarIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const PlusIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>;
const MinusIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>;
const ArrowRightIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>;
const ArrowLeftIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>;
const XIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
const BellIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;
const MapPinIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const ClockIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const TrashIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const PhoneIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
const InstagramIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>;
const ShoppingBagIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const HomeIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const GridIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>;
const UserIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const CheckIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>;
const FireIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>;

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function normalizeOptionId(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }

function getItemMeta(id) {
  const n = id ? String(id).charCodeAt(0) + String(id).charCodeAt(1 % String(id).length) : 0;
  return {
    rating: (4.1 + (n % 9) * 0.1).toFixed(1),
    reviews: 40 + (n * 17 % 360),
    time: 12 + (n % 25),
    calories: 200 + (n % 400),
  };
}

// ─────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────
function useFavorites(menuId, isBuilder) {
  const [favorites, setFavorites] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return [];
    try { return JSON.parse(window.localStorage.getItem(`safrah:fav:${menuId}`) || "[]"); } catch { return []; }
  });
  const toggleFav = useCallback((itemId, e) => {
    e?.stopPropagation();
    if (isBuilder) return;
    setFavorites(prev => {
      const s = String(itemId);
      const next = prev.includes(s) ? prev.filter(i => i !== s) : [...prev, s];
      try { window.localStorage.setItem(`safrah:fav:${menuId}`, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [menuId, isBuilder]);
  return { favorites, toggleFav };
}

function useOnboarding(menuId, isBuilder) {
  const [show, setShow] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return false;
    try { return !window.localStorage.getItem(`safrah:onboard:${menuId}`); } catch { return false; }
  });
  const dismiss = useCallback(() => {
    setShow(false);
    if (!isBuilder) try { window.localStorage.setItem(`safrah:onboard:${menuId}`, "1"); } catch {}
  }, [menuId, isBuilder]);
  return { show, dismiss };
}

// ─────────────────────────────────────────────
// STAR ROW
// ─────────────────────────────────────────────
function StarRow({ value, onPick, primaryColor }) {
  return (
    <div className="flex items-center gap-2 justify-center">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n} type="button" onClick={() => onPick(n)}
          className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all active:scale-90 ${value >= n ? "scale-110" : "bg-gray-50 text-gray-300 hover:text-yellow-400 border border-gray-100"}`}
          style={value >= n ? { backgroundColor: `${primaryColor}20`, color: "#F59E0B", border: `1px solid ${primaryColor}40` } : {}}
        >★</button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// PRODUCT DETAILS PAGE
// ─────────────────────────────────────────────
function ProductDetailsPage({ item, runtime, primaryColor, onBack, onAdded, isFavorite, toggleFav, settings }) {
  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : (Array.isArray(item?.option_groups) ? item.option_groups : []);
  const optionOnlyGroups = optionGroups.filter(g => (g.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter(g => (g.kind ?? "option") === "preference");

  const [selectedMap, setSelectedMap] = useState(() => {
    const m = new Map();
    for (const g of optionGroups) {
      const min = Math.max(0, Number(g.min_select ?? 0), g.required ? 1 : 0);
      if ((g.kind ?? "option") === "option" && min > 0) {
        m.set(String(g.id), (g.options ?? []).slice(0, min).map(o => Number(o.id)));
      }
    }
    return m;
  });

  const [preferencesMap, setPreferencesMap] = useState(() => {
    const p = {};
    for (const g of optionGroups) {
      if ((g.kind ?? "option") === "preference") {
        const key = String(g.preference_key ?? "").trim() || String(g.id);
        const min = Math.max(0, Number(g.min_select ?? 0), g.required ? 1 : 0);
        const inputType = g.preference_input_type ?? "single";
        p[key] = inputType === "text" ? "" : min > 0 ? (g.options ?? []).slice(0, min).map(o => String(o.value ?? o.id)) : [];
      }
    }
    return p;
  });

  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const { time: prepTime, calories, rating, reviews } = getItemMeta(item?.id);
  const contentsLines = useMemo(() => String(item?.contents ?? "").split("\n").map(l => l.trim()).filter(Boolean), [item?.contents]);

  const selectedOptionIds = useMemo(() => { const ids = []; for (const a of selectedMap.values()) ids.push(...a); return [...new Set(ids)]; }, [selectedMap]);
  const selectedOptions = useMemo(() => runtime?.resolveSelectedOptions?.(item, selectedOptionIds) ?? [], [item, runtime, selectedOptionIds]);
  const optionsPrice = selectedOptions.reduce((s, o) => s + Number(o.price_delta || 0), 0);
  const itemPrice = Number(item?.price || 0);
  const totalPrice = (itemPrice + optionsPrice) * qty;

  const selectionValid = useMemo(() => {
    if (!item) return false;
    return (runtime?.validateOptionSelection?.(item, selectedOptionIds)?.ok ?? true) &&
           (runtime?.validatePreferenceSelection?.(item, preferencesMap)?.ok ?? true);
  }, [item, preferencesMap, runtime, selectedOptionIds]);

  function pick(group, optionId, checked) {
    const gid = String(group.id), max = Math.max(1, Number(group.max_select ?? 1)), multi = max > 1;
    setSelectedMap(prev => {
      const next = new Map(prev), cur = new Set(next.get(gid) ?? []);
      const id = normalizeOptionId(optionId);
      if (checked) { if (!multi) cur.clear(); cur.add(id); if (multi && cur.size > max) { const a = [...cur]; cur.clear(); a.slice(a.length - max).forEach(k => cur.add(k)); } }
      else cur.delete(id);
      next.set(gid, [...cur]); return next;
    });
  }

  function prefKey(g) { return String(g.preference_key ?? "").trim() || String(g.id); }
  function setTextPref(g, v) { setPreferencesMap(p => ({ ...p, [prefKey(g)]: v })); }
  function togglePrefOption(g, option) {
    const key = prefKey(g), max = Math.max(1, Number(g.max_select ?? 1));
    const multi = (g.preference_input_type ?? "single") === "multi" || max > 1;
    const val = String(option.value ?? option.id);
    setPreferencesMap(prev => {
      const cur = Array.isArray(prev[key]) ? [...prev[key]] : [];
      const exists = cur.includes(val);
      let next = exists ? cur.filter(v => v !== val) : multi ? [...cur, val].slice(-max) : [val];
      return { ...prev, [key]: next };
    });
  }

  async function handleAdd() {
    if (!item || !selectionValid || adding) return;
    setAdding(true);
    for (let i = 0; i < qty; i++) runtime?.addToCart?.(item.id, { optionIds: selectedOptionIds, preferences: preferencesMap });
    setTimeout(() => { setAdding(false); onAdded?.(); }, 350);
  }

  if (!item) return null;

  return (
    <div dir="rtl" className="fixed inset-0 z-[100] bg-white flex flex-col overflow-hidden text-right animate-in slide-in-from-bottom duration-300">
      {/* Hero Image */}
      <div className="relative w-full h-72 flex-shrink-0 bg-gray-100">
        {item.image
          ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-8xl">🥗</div>
        }
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
          <button onClick={onBack} className="w-11 h-11 bg-white/95 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform">
            <ArrowRightIcon className="w-5 h-5 text-gray-900" />
          </button>
          <button onClick={e => toggleFav(item.id, e)} className="w-11 h-11 bg-white/95 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform">
            <HeartIcon className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-36">
        <div className="p-5">
          {/* Title + meta */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h1 className="text-2xl font-black text-gray-900 leading-tight flex-1">{item.name}</h1>
            <span className="text-xl font-black flex-shrink-0" style={{ color: "#FF6B35" }}>{formatPrice(itemPrice, settings, "en")}</span>
          </div>

          {/* Quick stats row */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1"><StarIcon className="w-3.5 h-3.5 text-yellow-400" /><span className="text-xs font-bold text-gray-700">{rating}</span><span className="text-xs text-gray-400">({reviews})</span></div>
            <div className="flex items-center gap-1"><ClockIcon className="w-3.5 h-3.5 text-gray-400" /><span className="text-xs font-bold text-gray-600">{prepTime} دقيقة</span></div>
            <div className="flex items-center gap-1"><FireIcon className="w-3.5 h-3.5 text-orange-400" /><span className="text-xs font-bold text-gray-600">{calories} سعرة</span></div>
          </div>

          {item.description && <p className="text-sm text-gray-500 leading-relaxed mb-5">{item.description}</p>}

          {contentsLines.length > 0 && (
            <div className="mb-5 bg-orange-50 border border-orange-100 rounded-2xl p-4">
              <h3 className="text-sm font-black text-gray-800 mb-2">المكونات</h3>
              <div className="flex flex-wrap gap-2">
                {contentsLines.map((line, i) => (
                  <span key={i} className="text-xs font-semibold bg-white border border-orange-200 text-orange-800 px-3 py-1 rounded-full">{line}</span>
                ))}
              </div>
            </div>
          )}

          {/* Option Groups */}
          {optionOnlyGroups.map(group => {
            const picked = new Set(selectedMap.get(String(group.id)) ?? []);
            const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
            const max = Math.max(1, Number(group.max_select ?? 1));
            const multi = max > 1;
            return (
              <section key={group.id} className="mb-5">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-base font-black text-gray-900">{group.name}</h3>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${min > 0 ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-500"}`}>
                    {min > 0 ? "مطلوب" : "اختياري"}
                  </span>
                </div>
                <div className="space-y-2">
                  {(group.options ?? []).map(option => {
                    const id = normalizeOptionId(option.id);
                    const checked = picked.has(id);
                    return (
                      <label key={option.id} className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer active:scale-[0.98] ${checked ? "border-orange-400 bg-orange-50" : "border-gray-100 bg-gray-50"}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${checked ? "border-orange-500 bg-orange-500" : "border-gray-300"}`}>
                            {checked && <div className="w-2 h-2 bg-white rounded-full" />}
                          </div>
                          <span className="font-semibold text-sm text-gray-800">{option.name}</span>
                        </div>
                        {Number(option.price_delta) > 0 && (
                          <span className="text-sm font-bold text-gray-500">+{formatPrice(option.price_delta, settings, "en")}</span>
                        )}
                        <input type={multi ? "checkbox" : "radio"} checked={checked} onChange={e => pick(group, id, e.target.checked)} className="sr-only" />
                      </label>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Preference Groups */}
          {preferenceGroups.map(group => {
            const key = prefKey(group);
            const inputType = group.preference_input_type ?? "single";
            const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
            return (
              <section key={group.id} className="mb-5">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-base font-black text-gray-900">{group.name}</h3>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${min > 0 ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-500"}`}>
                    {min > 0 ? "مطلوب" : "اختياري"}
                  </span>
                </div>
                {inputType === "text" ? (
                  <textarea
                    value={String(preferencesMap[key] ?? "")}
                    onChange={e => setTextPref(group, e.target.value)}
                    placeholder="ملاحظات خاصة..."
                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 text-sm outline-none focus:border-orange-300 transition-colors text-right resize-none"
                    rows={3}
                  />
                ) : (
                  <div className="space-y-2">
                    {(group.options ?? []).map(option => {
                      const val = String(option.value ?? option.id);
                      const checked = (Array.isArray(preferencesMap[key]) ? preferencesMap[key] : []).includes(val);
                      return (
                        <label key={option.id} className={`flex items-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer active:scale-[0.98] ${checked ? "border-orange-400 bg-orange-50" : "border-gray-100 bg-gray-50"}`}>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all mr-3 ${checked ? "border-orange-500 bg-orange-500" : "border-gray-300"}`}>
                            {checked && <div className="w-2 h-2 bg-white rounded-full" />}
                          </div>
                          <span className="font-semibold text-sm text-gray-800">{option.name}</span>
                          <input type={inputType === "multi" ? "checkbox" : "radio"} checked={checked} onChange={() => togglePrefOption(group, option)} className="sr-only" />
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

      {/* Bottom CTA */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex items-center gap-3 pb-safe">
        <div className="flex items-center bg-gray-100 rounded-full px-1 py-1 gap-1">
          <button disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center rounded-full disabled:opacity-30 active:scale-90 transition-all" style={qty > 1 ? { backgroundColor: "#FF6B35", color: "white" } : {}}>
            <MinusIcon className="w-4 h-4" />
          </button>
          <span className="font-black text-base w-8 text-center">{qty}</span>
          <button onClick={() => setQty(q => q + 1)} className="w-9 h-9 flex items-center justify-center rounded-full active:scale-90 transition-all text-white" style={{ backgroundColor: "#FF6B35" }}>
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
        <button
          disabled={!selectionValid || adding}
          onClick={handleAdd}
          className="flex-1 py-4 rounded-full font-black text-white flex justify-between items-center px-5 shadow-lg shadow-orange-200 active:scale-95 transition-all disabled:opacity-50"
          style={{ backgroundColor: "#FF6B35" }}
        >
          <span>{adding ? "جاري الإضافة..." : "أضف للسلة"}</span>
          <span>{formatPrice(totalPrice, settings, "en")}</span>
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PRODUCT CARD (standard)
// ─────────────────────────────────────────────
function ProductCard({ item, primaryColor, onPress, isFav, onToggleFav, settings }) {
  const { rating, reviews, time } = getItemMeta(item.id);
  return (
    <div className="flex-shrink-0 w-44 cursor-pointer group active:scale-95 transition-transform" onClick={onPress}>
      <div className="relative h-44 rounded-3xl overflow-hidden bg-gray-100 mb-3">
        {item.image
          ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center text-5xl bg-orange-50">🥗</div>
        }
        <button onClick={e => onToggleFav(item.id, e)} className="absolute top-2.5 right-2.5 w-8 h-8 bg-white/95 rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform z-10">
          <HeartIcon className={`w-3.5 h-3.5 ${isFav ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
        </button>
        <div className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-md px-2 py-1 rounded-full flex items-center gap-1">
          <ClockIcon className="w-3 h-3 text-gray-600" />
          <span className="text-[10px] font-black text-gray-800">{time}د</span>
        </div>
      </div>
      <div className="px-1">
        <h4 className="font-black text-sm text-gray-900 truncate mb-1">{item.name}</h4>
        <div className="flex items-center gap-1 mb-2">
          <StarIcon className="w-3 h-3 text-yellow-400" />
          <span className="text-xs font-bold text-gray-700">{rating}</span>
          <span className="text-xs text-gray-400">({reviews})</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-black" style={{ color: primaryColor }}>{formatPrice(item.price, settings, "en")}</span>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm active:scale-90 transition-transform" style={{ backgroundColor: primaryColor }}>
            <PlusIcon className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PRODUCT ROW CARD (list style for category page)
// ─────────────────────────────────────────────
function ProductRowCard({ item, primaryColor, onPress, isFav, onToggleFav, settings }) {
  const { rating, time } = getItemMeta(item.id);
  return (
    <div className="flex gap-3 p-3 bg-white rounded-2xl shadow-sm border border-gray-50 cursor-pointer active:scale-[0.98] transition-transform group" onClick={onPress}>
      <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
        {item.image
          ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center text-3xl bg-orange-50">🥗</div>
        }
        <button onClick={e => onToggleFav(item.id, e)} className="absolute top-1.5 right-1.5 w-6 h-6 bg-white/95 rounded-full flex items-center justify-center shadow-sm active:scale-90 transition-transform">
          <HeartIcon className={`w-3 h-3 ${isFav ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
        </button>
      </div>
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          <h4 className="font-black text-sm text-gray-900 truncate">{item.name}</h4>
          {item.description && <p className="text-xs text-gray-400 line-clamp-2 mt-0.5 leading-relaxed">{item.description}</p>}
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black" style={{ color: primaryColor }}>{formatPrice(item.price, settings, "en")}</span>
            <div className="flex items-center gap-0.5">
              <StarIcon className="w-3 h-3 text-yellow-400" />
              <span className="text-xs font-bold text-gray-600">{rating}</span>
            </div>
            <div className="flex items-center gap-0.5">
              <ClockIcon className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">{time}د</span>
            </div>
          </div>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white flex-shrink-0" style={{ backgroundColor: primaryColor }}>
            <PlusIcon className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CATEGORY CHIP (circular)
// ─────────────────────────────────────────────
function CategoryChip({ category, isActive, onPress, primaryColor }) {
  return (
    <div className="flex flex-col items-center gap-1.5 cursor-pointer flex-shrink-0 group" onClick={onPress}>
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center overflow-hidden transition-all active:scale-90 border-2"
        style={{ borderColor: isActive ? primaryColor : "transparent", backgroundColor: isActive ? `${primaryColor}15` : "#F5F5F5" }}
      >
        {category.image
          ? <img src={resolveAssetUrl(category.image)} alt={category.name} className="w-11 h-11 object-contain drop-shadow-sm" />
          : <span className="text-2xl">{category.emoji || "🍽️"}</span>
        }
      </div>
      <span className={`text-[11px] font-black text-center w-16 truncate transition-colors ${isActive ? "text-orange-600" : "text-gray-600"}`}>{category.name}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN TEMPLATE
// ─────────────────────────────────────────────
export default function FreshBistroTemplate({ menu, categories, settings, runtime, builder }) {
  const primaryColor = settings?.primaryColor || "#FF6B35";
  const extras = settings?.extras ?? {};
  const logoUrl = settings?.logo || menu?.settings?.logo;
  const coverUrl = settings?.cover || menu?.settings?.cover;
  const isBuilder = !!builder?.enabled;
  const cartCount = Number(runtime?.cartCount || 0);

  // ── Navigation stack ──
  const [history, setHistory] = useState(["explore"]);
  const activePage = history[history.length - 1] || "explore";
  const [searchQ, setSearchQ] = useState("");
  const [catSearchQ, setCatSearchQ] = useState("");
  const [activeTab, setActiveTab] = useState("explore");

  // ── Overlays ──
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRatingPopup, setShowRatingPopup] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(false);

  // ── Promo code ──
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  // ── Review states ──
  const [restRating, setRestRating] = useState(0);
  const [svcRating, setSvcRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState("");
  const [submitOk, setSubmitOk] = useState(false);
  const [popupRestRating, setPopupRestRating] = useState(0);
  const [popupSvcRating, setPopupSvcRating] = useState(0);
  const [popupComment, setPopupComment] = useState("");
  const [popupSubmitting, setPopupSubmitting] = useState(false);
  const [popupErr, setPopupErr] = useState("");
  const [restaurantRatingData, setRestaurantRatingData] = useState({ avg: 0, total: 0 });

  const { favorites, toggleFav } = useFavorites(menu?.id, isBuilder);
  const { show: showOnboarding, dismiss: dismissOnboarding } = useOnboarding(menu?.id, isBuilder);

  const tracker = useOrderTracker({
    menuId: menu?.id,
    orderId: runtime?.lastOrderId,
    initialStatus: runtime?.lastOrderStatus,
    setOrderStatus: runtime?.setLastOrderStatus,
    sheetOpen: true,
  });

  // Fetch restaurant rating for About page
  useEffect(() => {
    if (!menu?.id) return;
    let cancelled = false;
    menuApi.getMenuRatingsSummary(menu.id).then(res => {
      if (cancelled) return;
      const p = res?.data ?? res ?? {};
      setRestaurantRatingData({
        avg: Number(p.restaurant_avg ?? p.avg ?? 0),
        total: Number(p.total ?? p.count ?? 0),
      });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [menu?.id]);

  // Unread indicator
  useEffect(() => {
    if (isBuilder || !tracker.status || !menu?.id) return;
    try {
      const last = window.localStorage.getItem(`safrah:last_viewed_status:${menu.id}`);
      setUnreadNotifs(last !== tracker.status);
    } catch {}
  }, [tracker.status, menu?.id, isBuilder]);

  // Rating popup on order done
  useEffect(() => {
    if (isBuilder || !tracker.status || !menu?.id) return;
    if (tracker.status === "done" && runtime?.lastOrderId) {
      try {
        const rated = window.localStorage.getItem(`safrah:rated_order:${menu.id}`);
        if (rated !== String(runtime.lastOrderId)) setShowRatingPopup(true);
      } catch {}
    }
  }, [tracker.status, runtime?.lastOrderId, menu?.id, isBuilder]);

  // ── Flat items ──
  const allItems = useMemo(() =>
    (categories || []).flatMap(c => (c.items || []).map(i => ({
      ...i,
      categoryId: String(c.id),
      categoryName: c.name,
      optionGroups: i.optionGroups || i.option_groups || [],
    }))),
    [categories]
  );

  const filteredItems = useMemo(() => {
    if (!searchQ.trim()) return allItems;
    const q = searchQ.toLowerCase();
    return allItems.filter(i => i.name.toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q));
  }, [allItems, searchQ]);

  // ── Navigation helpers ──
  const navigateTo = useCallback((page) => {
    setHistory(prev => [...prev, page]);
    setCatSearchQ("");
  }, []);

  const navigateBack = useCallback(() => {
    setHistory(prev => prev.length > 1 ? prev.slice(0, -1) : prev);
  }, []);

  const navTab = useCallback((tab) => {
    setActiveTab(tab);
    setHistory([tab]);
    setSearchQ("");
    setCatSearchQ("");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // ── Rating handlers ──
  async function handleSubmitRating() {
    setSubmitErr("");
    if (restRating < 1 || svcRating < 1) { setSubmitErr("يرجى اختيار التقييم بالنجوم"); return; }
    setSubmitting(true);
    try {
      await menuApi.submitPublicRating({ menu_id: Number(menu?.id), restaurant_rating: restRating, service_rating: svcRating, comment: comment.trim() || undefined, source: "fresh-bistro:general" });
      setSubmitOk(true); setRestRating(0); setSvcRating(0); setComment("");
    } catch (e) { setSubmitErr(e?.message || "حدث خطأ"); }
    finally { setSubmitting(false); }
  }

  async function handleSubmitOrderRating() {
    setPopupErr("");
    if (popupRestRating < 1 || popupSvcRating < 1) { setPopupErr("يرجى اختيار التقييم"); return; }
    setPopupSubmitting(true);
    try {
      await menuApi.submitPublicRating({ menu_id: Number(menu?.id), restaurant_rating: popupRestRating, service_rating: popupSvcRating, comment: popupComment.trim() || undefined, source: `fresh-bistro:order:${runtime?.lastOrderId}` });
      if (runtime?.lastOrderId) try { window.localStorage.setItem(`safrah:rated_order:${menu.id}`, String(runtime.lastOrderId)); } catch {}
      setShowRatingPopup(false);
    } catch (e) { setPopupErr(e?.message || "حدث خطأ"); }
    finally { setPopupSubmitting(false); }
  }

  function handleSkipRating() {
    if (runtime?.lastOrderId) try { window.localStorage.setItem(`safrah:rated_order:${menu.id}`, String(runtime.lastOrderId)); } catch {}
    setShowRatingPopup(false);
  }

  // ── Notifications list ──
  const notifications = useMemo(() => {
    if (isBuilder || !runtime?.lastOrderId || !tracker.status) return [];
    const msgs = {
      sent: { title: "تم إرسال الطلب", msg: "طلبك قيد المراجعة لدى المطعم", emoji: "📝", color: "#3B82F6" },
      accepted: { title: "تم قبول الطلب", msg: "يستعد المطبخ لتحضير طلبك", emoji: "✅", color: "#8B5CF6" },
      preparing: { title: "قيد التحضير", msg: "طلبك في المطبخ الآن!", emoji: "🍳", color: "#F59E0B" },
      ready: { title: "جاهز!", msg: "طلبك جاهز للتسليم", emoji: "🛍️", color: "#10B981" },
      done: { title: "تم التسليم", msg: "بالهناء والشفاء!", emoji: "🎉", color: "#10B981" },
      cancelled: { title: "تم الإلغاء", msg: "تم إلغاء طلبك", emoji: "❌", color: "#EF4444" },
    };
    const ordered = ["sent", "accepted", "preparing", "ready", "done"];
    const idx = ordered.indexOf(tracker.status);
    const statuses = tracker.status === "cancelled" ? ["cancelled", "sent"] : ordered.slice(0, idx + 1).reverse();
    return statuses.map(s => ({ id: s, ...(msgs[s] || { title: s, msg: "", emoji: "🔔", color: "#FF6B35" }) }));
  }, [tracker.status, runtime?.lastOrderId, isBuilder]);

  // ─────────────────────────────────────────────
  // PAGE: ONBOARDING
  // ─────────────────────────────────────────────
  if (showOnboarding) {
    const tagline = extras.heroTagline || "صحة ولذة في كل وجبة";
    const featuredItem = allItems.find(i => i.image) || allItems[0];
    return (
      <div dir="rtl" className="fixed inset-0 z-[200] flex flex-col overflow-hidden text-right" style={{ background: `linear-gradient(160deg, ${primaryColor} 0%, #FF8C55 40%, #FFF5F0 100%)` }}>
        {/* Top section */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 pt-16 pb-8 text-center relative">
          {/* Decorative circles */}
          <div className="absolute top-10 right-10 w-32 h-32 rounded-full opacity-10 bg-white" />
          <div className="absolute top-20 left-5 w-20 h-20 rounded-full opacity-10 bg-white" />
          <div className="absolute bottom-20 right-5 w-16 h-16 rounded-full opacity-10 bg-white" />

          {/* Logo */}
          <div className="w-24 h-24 rounded-3xl bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center overflow-hidden mb-8 shadow-xl">
            {logoUrl
              ? <img src={resolveAssetUrl(logoUrl)} alt={menu?.name} className="w-20 h-20 object-contain" />
              : <span className="text-5xl">🥗</span>
            }
          </div>

          {/* Featured dish */}
          {featuredItem?.image && (
            <div className="w-52 h-52 rounded-full overflow-hidden shadow-2xl border-4 border-white/40 mb-8">
              <img src={resolveAssetUrl(featuredItem.image)} alt="" className="w-full h-full object-cover" />
            </div>
          )}

          <h1 className="text-3xl font-black text-white leading-tight mb-3">
            مرحباً بك في<br /><span className="text-white/90">{menu?.name || "مطعمنا"}</span>
          </h1>
          <p className="text-white/80 font-semibold text-base leading-relaxed max-w-xs">{tagline}</p>
        </div>

        {/* Bottom CTA */}
        <div className="px-8 pb-14 pt-4">
          <div className="bg-white/15 backdrop-blur-md rounded-3xl p-4 mb-4 text-center">
            <p className="text-white/90 text-sm font-semibold">اكتشف وجباتنا المميزة وادفع بكل سهولة</p>
          </div>
          <button
            onClick={dismissOnboarding}
            className="w-full py-4 rounded-full font-black text-lg shadow-2xl active:scale-95 transition-all"
            style={{ backgroundColor: "white", color: primaryColor }}
          >
            ابدأ الاستكشاف ←
          </button>
          {/* Dots */}
          <div className="flex justify-center gap-2 mt-5">
            <div className="w-6 h-2 rounded-full bg-white" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: EXPLORE
  // ─────────────────────────────────────────────
  function renderExplorePage() {
    const recommended = allItems.filter((_, i) => i % 3 === 0).slice(0, 8);
    const popular = allItems.filter((_, i) => i % 3 === 1).slice(0, 8);
    const recent = allItems.slice(-8).reverse();

    return (
      <div className="flex flex-col gap-0">
        {/* Header */}
        <div className="px-4 pt-5 pb-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 mb-0.5">
              {extras.restaurantLocation || menu?.settings?.address || ""}
            </p>
            <h2 className="text-2xl font-black text-gray-900">
              اكتشف القائمة 👋
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setShowNotifications(true);
                setUnreadNotifs(false);
                if (tracker.status && menu?.id) try { window.localStorage.setItem(`safrah:last_viewed_status:${menu.id}`, tracker.status); } catch {}
              }}
              className="relative w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center active:scale-90 transition-transform"
            >
              <BellIcon className="w-5 h-5 text-gray-700" />
              {unreadNotifs && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border-2 border-white" style={{ backgroundColor: primaryColor }} />}
            </button>
            {logoUrl && (
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 border-2 border-gray-100 flex-shrink-0">
                <img src={resolveAssetUrl(logoUrl)} alt="" className="w-full h-full object-contain" />
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="px-4 mb-4">
          <div className="relative">
            <SearchIcon className="w-4.5 h-4.5 absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)}
              placeholder="ابحث عن وجبتك المفضلة..."
              className="w-full bg-gray-100 rounded-full pr-11 pl-4 py-3.5 text-sm font-semibold outline-none focus:ring-2 transition-all text-right"
              style={{ "--tw-ring-color": `${primaryColor}40` }}
            />
            {searchQ && (
              <button onClick={() => setSearchQ("")} className="absolute left-4 top-1/2 -translate-y-1/2">
                <XIcon className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>
        </div>

        {searchQ ? (
          /* Search results */
          <div className="px-4 pb-8">
            <h3 className="text-lg font-black text-gray-900 mb-4">نتائج البحث ({filteredItems.length})</h3>
            {filteredItems.length > 0 ? (
              <div className="space-y-3">
                {filteredItems.map(item => (
                  <ProductRowCard
                    key={item.id} item={item} primaryColor={primaryColor} settings={settings}
                    isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
                    onPress={() => navigateTo(`product:${item.id}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-gray-400 font-semibold text-sm">
                <span className="text-5xl block mb-3">🔍</span>
                لا توجد نتائج لـ "{searchQ}"
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Promo Banner */}
            {extras.bannerEnabled !== false && extras.bannerEnabled !== "false" && (
              <div className="px-4 mb-5">
                <div className="relative rounded-3xl overflow-hidden p-5 shadow-lg" style={{ background: `linear-gradient(135deg, ${primaryColor}, #FF8C55)` }}>
                  <div className="relative z-10 w-2/3">
                    <span className="inline-block bg-white/25 backdrop-blur-sm text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                      {extras.bannerBadge || "عرض خاص"}
                    </span>
                    <h3 className="text-xl font-black text-white leading-tight mb-3 whitespace-pre-line">
                      {extras.bannerTitle || "خصم حتى 70%\nعلى طلبك الأول"}
                    </h3>
                    <button className="bg-white text-xs font-black px-5 py-2.5 rounded-full shadow-md active:scale-95 transition-transform" style={{ color: primaryColor }}>
                      {extras.bannerButtonText || "اطلب الآن"}
                    </button>
                  </div>
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 text-8xl opacity-90 drop-shadow-xl">
                    {extras.bannerEmoji || "🥗"}
                  </div>
                  {/* Decorative circles */}
                  <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10" />
                  <div className="absolute -right-3 -bottom-8 w-20 h-20 rounded-full bg-white/10" />
                </div>
              </div>
            )}

            {/* Category Rail */}
            <div className="mb-5">
              <div className="px-4 flex items-center justify-between mb-3">
                <h3 className="text-lg font-black text-gray-900">التصنيفات</h3>
                <button onClick={() => navTab("categories")} className="text-xs font-black px-3 py-1.5 rounded-full" style={{ color: primaryColor, backgroundColor: `${primaryColor}15` }}>
                  الكل
                </button>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 px-4 scrollbar-hide">
                {(categories || []).map(cat => (
                  <CategoryChip key={cat.id} category={cat} primaryColor={primaryColor} isActive={false} onPress={() => navigateTo(`category:${cat.id}`)} />
                ))}
              </div>
            </div>

            {/* Recommended */}
            {recommended.length > 0 && (
              <div className="mb-5">
                <div className="px-4 flex items-center justify-between mb-3">
                  <h3 className="text-lg font-black text-gray-900">⭐ المفضلة لك</h3>
                  <button onClick={() => navTab("categories")} className="text-xs font-bold text-gray-500 px-3 py-1.5 bg-gray-100 rounded-full">عرض الكل</button>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2 px-4 scrollbar-hide">
                  {recommended.map(item => (
                    <ProductCard
                      key={item.id} item={item} primaryColor={primaryColor} settings={settings}
                      isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
                      onPress={() => navigateTo(`product:${item.id}`)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Popular */}
            {popular.length > 0 && (
              <div className="mb-5">
                <div className="px-4 flex items-center justify-between mb-3">
                  <h3 className="text-lg font-black text-gray-900">🔥 الأكثر طلباً</h3>
                  <button onClick={() => navTab("categories")} className="text-xs font-bold text-gray-500 px-3 py-1.5 bg-gray-100 rounded-full">عرض الكل</button>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2 px-4 scrollbar-hide">
                  {popular.map(item => (
                    <ProductCard
                      key={item.id} item={item} primaryColor={primaryColor} settings={settings}
                      isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
                      onPress={() => navigateTo(`product:${item.id}`)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Recently Added */}
            {recent.length > 0 && (
              <div className="mb-5 px-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-black text-gray-900">🆕 أضيف مؤخراً</h3>
                </div>
                <div className="space-y-3">
                  {recent.map(item => (
                    <ProductRowCard
                      key={item.id} item={item} primaryColor={primaryColor} settings={settings}
                      isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
                      onPress={() => navigateTo(`product:${item.id}`)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: CATEGORIES
  // ─────────────────────────────────────────────
  function renderCategoriesPage() {
    return (
      <div className="px-4 pt-5 pb-8">
        <h2 className="text-2xl font-black text-gray-900 mb-5">استكشف القائمة</h2>
        <div className="grid grid-cols-2 gap-4">
          {(categories || []).map(cat => (
            <div
              key={cat.id}
              onClick={() => navigateTo(`category:${cat.id}`)}
              className="relative rounded-3xl overflow-hidden h-40 cursor-pointer active:scale-[0.97] transition-transform shadow-sm group"
            >
              {cat.image ? (
                <img src={resolveAssetUrl(cat.image)} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}40)` }}>
                  🍽️
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-3 right-3 left-3">
                <h4 className="font-black text-white text-sm truncate">{cat.name}</h4>
                <span className="text-[10px] font-bold text-white/70">{(cat.items || []).length} وجبة</span>
              </div>
              <div className="absolute top-3 left-3 w-7 h-7 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                <ArrowRightIcon className="w-3.5 h-3.5 text-white scale-x-[-1]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: CATEGORY DETAIL
  // ─────────────────────────────────────────────
  function renderCategoryDetailPage(categoryId) {
    const cat = (categories || []).find(c => String(c.id) === categoryId);
    if (!cat) return renderCategoriesPage();
    const items = cat.items || [];
    const displayed = catSearchQ.trim()
      ? items.filter(i => i.name.toLowerCase().includes(catSearchQ.toLowerCase()))
      : items;

    return (
      <div dir="rtl" className="fixed inset-0 z-[60] bg-white flex flex-col overflow-hidden text-right animate-in slide-in-from-bottom duration-300">
        {/* Header image */}
        <div className="relative h-52 flex-shrink-0 bg-gray-800">
          {cat.image
            ? <img src={resolveAssetUrl(cat.image)} alt={cat.name} className="w-full h-full object-cover opacity-70" />
            : <div className="w-full h-full flex items-center justify-center text-8xl" style={{ background: `linear-gradient(135deg, ${primaryColor}40, ${primaryColor}80)` }}>🍽️</div>
          }
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <button onClick={navigateBack} className="absolute top-4 right-4 w-10 h-10 bg-black/30 backdrop-blur-md text-white rounded-full flex items-center justify-center active:scale-90 transition-transform">
            <ArrowRightIcon className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 right-4 left-4">
            <h1 className="text-2xl font-black text-white">{cat.name}</h1>
            <p className="text-sm text-white/70 font-semibold mt-0.5">{items.length} وجبة متوفرة</p>
          </div>
        </div>

        {/* Category switcher */}
        <div className="flex gap-3 px-4 py-3 overflow-x-auto scrollbar-hide border-b border-gray-100 flex-shrink-0 bg-white">
          {(categories || []).map(c => (
            <button
              key={c.id}
              onClick={() => { setHistory(prev => [...prev.slice(0, -1), `category:${c.id}`]); setCatSearchQ(""); }}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-black transition-all ${String(c.id) === categoryId ? "text-white shadow-md" : "bg-gray-100 text-gray-600"}`}
              style={String(c.id) === categoryId ? { backgroundColor: primaryColor } : {}}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Search inside category */}
        <div className="px-4 py-3 bg-white flex-shrink-0">
          <div className="relative">
            <SearchIcon className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text" value={catSearchQ} onChange={e => setCatSearchQ(e.target.value)}
              placeholder={`البحث في ${cat.name}...`}
              className="w-full bg-gray-100 rounded-full pr-10 pl-4 py-2.5 text-sm font-semibold outline-none focus:ring-2 text-right"
              style={{ "--tw-ring-color": `${primaryColor}40` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 pb-24 pt-2 space-y-3">
          {displayed.length > 0 ? displayed.map(item => (
            <ProductRowCard
              key={item.id} item={{ ...item, optionGroups: item.optionGroups || item.option_groups || [], categoryName: cat.name }} primaryColor={primaryColor} settings={settings}
              isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
              onPress={() => navigateTo(`product:${item.id}`)}
            />
          )) : (
            <div className="text-center py-16 text-gray-400 font-semibold text-sm">
              <span className="text-5xl block mb-3">🍽️</span>
              لم يتم العثور على وجبات
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: FAVORITES
  // ─────────────────────────────────────────────
  function renderFavoritesPage() {
    const favItems = allItems.filter(i => favorites.includes(String(i.id)));
    return (
      <div className="px-4 pt-5 pb-8">
        <h2 className="text-2xl font-black text-gray-900 mb-5">المفضلة ❤️</h2>
        {favItems.length > 0 ? (
          <div className="space-y-3">
            {favItems.map(item => (
              <ProductRowCard
                key={item.id} item={item} primaryColor={primaryColor} settings={settings}
                isFav onToggleFav={toggleFav}
                onPress={() => navigateTo(`product:${item.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-4 pt-20">
            <div className="w-24 h-24 rounded-3xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15` }}>
              <HeartIcon className="w-12 h-12" style={{ color: primaryColor }} />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-lg mb-1">لا توجد مفضلة بعد</h3>
              <p className="text-sm text-gray-400 font-semibold leading-relaxed">احفظ الوجبات التي تعجبك<br />لتجدها هنا بسرعة</p>
            </div>
            <button onClick={() => navTab("explore")} className="mt-2 px-8 py-3.5 rounded-full font-black text-white shadow-lg shadow-orange-200 active:scale-95 transition-all" style={{ backgroundColor: primaryColor }}>
              ابدأ الاستكشاف
            </button>
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: CART
  // ─────────────────────────────────────────────
  function renderCartPage() {
    const lines = runtime?.cartLines || [];
    const subtotal = runtime?.cartTotal || 0;
    const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal - discount;

    return (
      <div className="px-4 pt-5 pb-8 min-h-full flex flex-col">
        <h2 className="text-2xl font-black text-gray-900 mb-5">طلبك 🛍️</h2>

        {lines.length > 0 ? (
          <>
            {/* Cart items */}
            <div className="space-y-3 mb-5">
              {lines.map(line => (
                <div key={line.id} className="bg-white rounded-3xl p-4 shadow-sm border border-gray-50 flex gap-3">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
                    {line.item?.image
                      ? <img src={resolveAssetUrl(line.item.image)} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-3xl">🥗</div>
                    }
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 className="font-black text-sm text-gray-900 truncate">{line.item?.name}</h4>
                      {line.optionSelections?.length > 0 && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{line.optionSelections.map(o => o.name).join("، ")}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-black" style={{ color: primaryColor }}>{formatPrice(line.unitPrice, settings, "en")}</span>
                      <div className="flex items-center gap-2">
                        <button onClick={() => runtime?.setQty?.(line.id, line.quantity - 1)} className="w-7 h-7 rounded-full border-2 flex items-center justify-center active:scale-90 transition-transform" style={{ borderColor: primaryColor }}>
                          <MinusIcon className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                        </button>
                        <span className="text-sm font-black w-5 text-center">{line.quantity}</span>
                        <button onClick={() => runtime?.setQty?.(line.id, line.quantity + 1)} className="w-7 h-7 rounded-full flex items-center justify-center active:scale-90 transition-transform text-white" style={{ backgroundColor: primaryColor }}>
                          <PlusIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-50 mb-4">
              <h4 className="font-black text-sm text-gray-800 mb-3">رمز الخصم</h4>
              <div className="flex gap-2">
                <input
                  type="text" value={promoCode} onChange={e => setPromoCode(e.target.value)}
                  placeholder="أدخل كود الخصم..."
                  disabled={promoApplied}
                  className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm font-semibold outline-none text-right"
                />
                <button
                  onClick={() => { if (promoCode.trim()) setPromoApplied(p => !p); }}
                  className={`px-5 py-2.5 rounded-full text-sm font-black transition-all active:scale-95 ${promoApplied ? "bg-green-500 text-white" : "text-white"}`}
                  style={!promoApplied ? { backgroundColor: primaryColor } : {}}
                >
                  {promoApplied ? <CheckIcon className="w-4 h-4" /> : "تطبيق"}
                </button>
              </div>
              {promoApplied && <p className="text-xs text-green-600 font-bold mt-2 text-right">✅ تم تطبيق خصم 10%</p>}
            </div>

            {/* Order summary */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50 mb-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold text-gray-500">المجموع الفرعي</span>
                <span className="text-sm font-black text-gray-800">{formatPrice(subtotal, settings, "en")}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-bold text-green-600">خصم 10%</span>
                  <span className="text-sm font-black text-green-600">-{formatPrice(discount, settings, "en")}</span>
                </div>
              )}
              <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-1">
                <span className="text-base font-black text-gray-900">المجموع الكلي</span>
                <span className="text-xl font-black" style={{ color: primaryColor }}>{formatPrice(total, settings, "en")}</span>
              </div>
            </div>

            <button
              onClick={() => runtime?.setCheckoutOpen?.(true)}
              className="w-full py-4 rounded-full font-black text-white text-base shadow-xl shadow-orange-200 active:scale-95 transition-all flex items-center justify-between px-6"
              style={{ backgroundColor: primaryColor }}
            >
              <span>إتمام الطلب</span>
              <span>{formatPrice(total, settings, "en")}</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-4 pt-20">
            <div className="w-24 h-24 rounded-3xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15` }}>
              <ShoppingBagIcon className="w-12 h-12" style={{ color: primaryColor }} />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-lg mb-1">سلتك فارغة</h3>
              <p className="text-sm text-gray-400 font-semibold">أضف وجباتك المفضلة وابدأ الطلب</p>
            </div>
            <button onClick={() => navTab("explore")} className="mt-2 px-8 py-3.5 rounded-full font-black text-white shadow-lg shadow-orange-200 active:scale-95 transition-all" style={{ backgroundColor: primaryColor }}>
              تصفح القائمة
            </button>
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: ABOUT
  // ─────────────────────────────────────────────
  function renderAboutPage() {
    const hours = extras.openingHours || "9:00 ص — 12:00 م";
    const story = extras.aboutStory || `نقدم لكم أشهى الوجبات الطازجة المحضّرة بعناية من أجود المكونات. هدفنا أن تكون كل وجبة تجربة لا تُنسى.`;
    const phone = menu?.phone || menu?.whatsapp;
    const instagram = extras.instagramUrl;

    return (
      <div className="pb-8">
        {/* Cover */}
        <div className="relative h-52 bg-gray-800">
          {coverUrl
            ? <img src={resolveAssetUrl(coverUrl)} alt="" className="w-full h-full object-cover opacity-80" />
            : <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${primaryColor}, #FF8C55)` }} />
          }
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 right-4 left-4 flex items-end gap-3">
            <div className="w-16 h-16 rounded-2xl bg-white border-2 border-white shadow-xl overflow-hidden flex-shrink-0">
              {logoUrl
                ? <img src={resolveAssetUrl(logoUrl)} alt="" className="w-full h-full object-contain" />
                : <div className="w-full h-full flex items-center justify-center text-2xl" style={{ backgroundColor: `${primaryColor}15` }}>🥗</div>
              }
            </div>
            <div>
              <h1 className="text-xl font-black text-white">{menu?.name || "مطعمنا"}</h1>
              {restaurantRatingData.avg > 0 && (
                <div className="flex items-center gap-1 mt-0.5">
                  <StarIcon className="w-3.5 h-3.5 text-yellow-400" />
                  <span className="text-sm font-bold text-white">{restaurantRatingData.avg.toFixed(1)}</span>
                  <span className="text-xs text-white/70">({restaurantRatingData.total} تقييم)</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-4 pt-5 space-y-4">
          {/* Story */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <h3 className="font-black text-gray-900 mb-3">قصتنا</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{story}</p>
          </div>

          {/* Info grid */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <h3 className="font-black text-gray-900 mb-3">معلومات المطعم</h3>
            <div className="space-y-3">
              {extras.restaurantLocation && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}15` }}>
                    <MapPinIcon className="w-4.5 h-4.5" style={{ color: primaryColor }} />
                  </div>
                  <span className="text-sm font-semibold text-gray-700">{extras.restaurantLocation}</span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}15` }}>
                  <ClockIcon className="w-4.5 h-4.5" style={{ color: primaryColor }} />
                </div>
                <span className="text-sm font-semibold text-gray-700">{hours}</span>
              </div>
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}15` }}>
                    <PhoneIcon className="w-4.5 h-4.5" style={{ color: primaryColor }} />
                  </div>
                  <span className="text-sm font-semibold text-gray-700">{phone}</span>
                </a>
              )}
              {instagram && (
                <a href={instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primaryColor}15` }}>
                    <InstagramIcon className="w-4.5 h-4.5" style={{ color: primaryColor }} />
                  </div>
                  <span className="text-sm font-semibold text-gray-700">انستغرام</span>
                </a>
              )}
            </div>
          </div>

          {/* Rating form */}
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <h3 className="font-black text-gray-900 mb-1">قيّم تجربتك</h3>
            <p className="text-xs text-gray-400 font-semibold mb-4">رأيك يهمنا جداً</p>

            {submitOk ? (
              <div className="text-center py-6">
                <div className="text-5xl mb-3">❤️</div>
                <h4 className="font-black text-gray-900 mb-1">شكراً لتقييمك!</h4>
                <p className="text-sm text-gray-400 font-semibold mb-4">نقدر ملاحظاتك القيمة</p>
                <button onClick={() => setSubmitOk(false)} className="px-6 py-2.5 rounded-full font-black text-white text-sm" style={{ backgroundColor: primaryColor }}>تقييم آخر</button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-black text-gray-500 mb-2 text-center">تقييم المطعم والوجبات</p>
                  <StarRow value={restRating} onPick={setRestRating} primaryColor={primaryColor} />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-500 mb-2 text-center">تقييم الخدمة</p>
                  <StarRow value={svcRating} onPick={setSvcRating} primaryColor={primaryColor} />
                </div>
                <textarea
                  value={comment} onChange={e => setComment(e.target.value)}
                  placeholder="اكتب تعليقك..."
                  className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-4 text-sm outline-none focus:border-orange-300 transition-colors text-right resize-none"
                  rows={3}
                />
                {submitErr && <p className="text-red-500 text-xs font-bold text-center">{submitErr}</p>}
                <button disabled={submitting} onClick={handleSubmitRating} className="w-full py-3.5 rounded-full font-black text-white active:scale-95 transition-all disabled:opacity-50" style={{ backgroundColor: primaryColor }}>
                  {submitting ? "جاري الإرسال..." : "إرسال التقييم"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // ACTIVE VIEW ROUTER
  // ─────────────────────────────────────────────
  function renderActiveView() {
    if (activePage.startsWith("product:")) {
      const itemId = activePage.split(":")[1];
      const item = allItems.find(i => String(i.id) === itemId);
      return (
        <ProductDetailsPage
          key={itemId} item={item} runtime={runtime} primaryColor={primaryColor}
          settings={settings} isFavorite={favorites.includes(itemId)} toggleFav={toggleFav}
          onBack={navigateBack} onAdded={navigateBack}
        />
      );
    }
    if (activePage.startsWith("category:")) {
      return renderCategoryDetailPage(activePage.split(":")[1]);
    }
    switch (activePage) {
      case "explore": return renderExplorePage();
      case "categories": return renderCategoriesPage();
      case "favorites": return renderFavoritesPage();
      case "cart": return renderCartPage();
      case "about": return renderAboutPage();
      default: return renderExplorePage();
    }
  }

  // ─────────────────────────────────────────────
  // BOTTOM NAV CONFIG
  // ─────────────────────────────────────────────
  const navItems = [
    { id: "explore", label: "استكشف", Icon: HomeIcon },
    { id: "categories", label: "القائمة", Icon: GridIcon },
    { id: "favorites", label: "المفضلة", Icon: HeartIcon },
    { id: "cart", label: "السلة", Icon: ShoppingBagIcon, badge: cartCount },
    { id: "about", label: "عنّا", Icon: UserIcon },
  ];

  const showNav = !activePage.startsWith("product:") && !activePage.startsWith("category:");

  // ─────────────────────────────────────────────
  // ROOT RENDER
  // ─────────────────────────────────────────────
  return (
    <div dir="rtl" className="relative w-full h-full flex flex-col font-sans select-none bg-[#F8F8F8] text-gray-900 overflow-hidden text-right">

      {/* Main scrollable area */}
      <div className="flex-1 overflow-y-auto scrollbar-hide pb-28">
        {renderActiveView()}
      </div>

      {/* ── BOTTOM NAV ── */}
      {showNav && (
        <div className={`${isBuilder ? "absolute" : "fixed"} bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4`}>
          <div className="bg-white rounded-[2rem] shadow-2xl shadow-black/15 border border-gray-100 px-2 py-2 flex items-center justify-between gap-1">
            {navItems.map(({ id, label, Icon, badge }) => {
              const isActive = activeTab === id;
              return isActive ? (
                <button key={id} className="flex items-center gap-2 px-4 py-3 rounded-full font-black text-sm text-white transition-all" style={{ backgroundColor: primaryColor }}>
                  <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                  <span>{label}</span>
                </button>
              ) : (
                <button key={id} onClick={() => navTab(id)} className="relative w-12 h-12 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 active:scale-90 transition-all">
                  <Icon className="w-5 h-5" />
                  {badge > 0 && (
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full border-2 border-white" style={{ backgroundColor: primaryColor }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── NOTIFICATIONS SHEET ── */}
      {showNotifications && (
        <div dir="rtl" className="fixed inset-0 z-[110] flex flex-col justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-200 text-right">
          <div className="absolute inset-0" onClick={() => setShowNotifications(false)} />
          <div className="relative bg-white rounded-t-[2rem] p-6 flex flex-col max-h-[70vh] animate-in slide-in-from-bottom duration-300">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-black text-gray-900">الإشعارات</h2>
              <button onClick={() => setShowNotifications(false)} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center active:scale-90">
                <XIcon className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pb-4">
              {notifications.length > 0 ? notifications.map(n => (
                <div key={n.id} className="flex gap-3 p-4 rounded-2xl border border-gray-100 bg-gray-50">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ backgroundColor: `${n.color}15` }}>
                    {n.emoji}
                  </div>
                  <div>
                    <p className="font-black text-sm text-gray-900">{n.title}</p>
                    <p className="text-xs text-gray-500 font-semibold mt-0.5">{n.msg}</p>
                  </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-3">
                  <BellIcon className="w-14 h-14 text-gray-200" />
                  <p className="text-sm font-semibold">لا توجد إشعارات</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── ORDER RATING POPUP ── */}
      {showRatingPopup && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div dir="rtl" className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center animate-in zoom-in-95 duration-300">
            <span className="text-5xl block mb-3">🎉</span>
            <h3 className="text-xl font-black text-gray-900 mb-1">طلبك تم التسليم!</h3>
            <p className="text-sm text-gray-500 mb-5">كيف كانت تجربتك معنا؟</p>
            <div className="space-y-4 mb-5">
              <div>
                <p className="text-xs font-black text-gray-500 mb-2">تقييم المطعم</p>
                <StarRow value={popupRestRating} onPick={setPopupRestRating} primaryColor={primaryColor} />
              </div>
              <div>
                <p className="text-xs font-black text-gray-500 mb-2">تقييم الخدمة</p>
                <StarRow value={popupSvcRating} onPick={setPopupSvcRating} primaryColor={primaryColor} />
              </div>
            </div>
            <textarea value={popupComment} onChange={e => setPopupComment(e.target.value)} placeholder="تعليقك..." className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl p-3 text-sm resize-none mb-4 text-right outline-none" rows={2} />
            {popupErr && <p className="text-red-500 text-xs font-bold mb-3">{popupErr}</p>}
            <div className="flex gap-3">
              <button disabled={popupSubmitting} onClick={handleSubmitOrderRating} className="flex-1 py-3.5 rounded-full font-black text-white text-sm active:scale-95 transition-all disabled:opacity-50" style={{ backgroundColor: primaryColor }}>
                {popupSubmitting ? "..." : "إرسال"}
              </button>
              <button disabled={popupSubmitting} onClick={handleSkipRating} className="px-5 py-3.5 rounded-full font-black bg-gray-100 text-gray-600 text-sm active:scale-95 transition-all">
                تخطي
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
