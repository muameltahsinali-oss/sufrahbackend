"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import ItemPriceDisplay from "../_shared/parts/ItemPriceDisplay";
import { useOrderTracker } from "../../components/menu/useOrderTracker";
import { menuApi } from "../../features/menu/menu.api";

// ─────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────
const SearchIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const HeartOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const HeartSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const StarIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const StarOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const StarSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const PlusIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>;
const MinusIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>;
const ArrowLeftIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>;
const XIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
const MapPinIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const ClockIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const TrashIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const PhoneIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
const InstagramIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>;
const HomeOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const HomeSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const UserOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const UserSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const BikeIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>;
const ShoppingBagOutline = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const ShoppingBagSolid = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const CartOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>;
const CartSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12Z"/></svg>;
const GridIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>;
const BellOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;
const BellSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;


// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function normalizeOptionId(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function formatOperatingHoursSummary(operatingHours) {
  if (!Array.isArray(operatingHours) || !operatingHours.length) return "";
  const today = DAY_NAMES[new Date().getDay()];
  const row = operatingHours.find((entry) => String(entry?.day || "").toLowerCase() === today);
  if (!row) return "";
  if (row.closed) return "مغلق اليوم";
  const open = String(row.open || "").trim();
  const close = String(row.close || "").trim();
  if (!open || !close) return "";
  return `${open} — ${close}`;
}

function resolveFreshBistroExtras(extras, menu, settings) {
  const bag = extras && typeof extras === "object" ? extras : {};
  const root = settings && typeof settings === "object" ? settings : {};
  const nested = root.extras && typeof root.extras === "object" ? root.extras : {};
  return {
    ...bag,
    restaurantLocation: String(bag.restaurantLocation || bag.heroLocation || nested.heroLocation || "").trim(),
    locationUrl: String(bag.locationUrl || root.googleMapLink || "").trim(),
    contactPhone: String(bag.contactPhone || menu?.phone || menu?.whatsapp || root.phone || root.whatsapp || "").trim(),
    instagramUrl: String(bag.instagramUrl || root.instagram || "").trim(),
    aboutStory: String(bag.aboutStory || root.description || "").trim(),
    openingHours: String(bag.openingHours || formatOperatingHoursSummary(root.operating_hours) || "").trim(),
  };
}

function normalizeMenuItem(item, category) {
  const image = item?.image || item?.imageUrl || "";
  const compareAtPrice = item?.compareAtPrice ?? item?.compare_at_price ?? null;
  return {
    ...item,
    image,
    compareAtPrice,
    compare_at_price: compareAtPrice,
    categoryId: String(category.id),
    categoryName: category.name,
    optionGroups: item.optionGroups || item.option_groups || [],
  };
}

function getItemMeta(id) {
  const n = id ? String(id).charCodeAt(0) + String(id).charCodeAt(1 % String(id).length) : 0;
  return {
    rating: (4.1 + (n % 9) * 0.1).toFixed(1),
    reviews: 40 + (n * 17 % 360),
    time: 15 + (n % 20),
    calories: 200 + (n % 400),
    weight: 200 + (n % 150),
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
// PRODUCT DETAILS PAGE
// ─────────────────────────────────────────────
function ProductDetailsPage({ item, runtime, primaryColor, onBack, onAdded, isFavorite, toggleFav, settings, orderingEnabled = true }) {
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
  const { time: prepTime, calories, rating, reviews, weight } = getItemMeta(item?.id);
  const contentsLines = useMemo(() => String(item?.contents ?? "").split("\n").map(l => l.trim()).filter(Boolean), [item?.contents]);

  const selectedOptionIds = useMemo(() => { const ids = []; for (const a of selectedMap.values()) ids.push(...a); return [...new Set(ids)]; }, [selectedMap]);
  const selectedOptions = useMemo(() => runtime?.resolveSelectedOptions?.(item, selectedOptionIds) ?? [], [item, runtime, selectedOptionIds]);
  const optionsPrice = selectedOptions.reduce((s, o) => s + Number(o.price_delta || 0), 0);
  const itemPrice = Number(item?.price || 0);
  const totalPrice = (itemPrice + optionsPrice) * qty;

  const selectionValid = useMemo(() => {
    if (!item) return false;
    const optionValid = runtime?.validateOptionSelection?.(item, selectedOptionIds)?.ok ?? true;
    const prefValid = runtime?.validatePreferenceSelection?.(item, preferencesMap)?.ok ?? true;
    return optionValid && prefValid;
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
    if (!item || adding || !selectionValid || !orderingEnabled) return;
    setAdding(true);
    for (let i = 0; i < qty; i++) {
      runtime?.addToCart?.(item.id, { optionIds: selectedOptionIds, preferences: preferencesMap });
    }
    setTimeout(() => { setAdding(false); onAdded?.(); }, 350);
  }

  if (!item) return null;

  return (
    <div dir="rtl" className="fixed inset-0 z-[100] bg-[#FDFDFD] flex flex-col overflow-hidden text-right animate-in slide-in-from-bottom duration-300">
      {/* Product Image header with curved bottom */}
      <div className="relative w-full h-[40%] flex-shrink-0" style={{ background: primaryColor, borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22><circle cx=%2250%22 cy=%2250%22 r=%2240%22 fill=%22none%22 stroke=%22white%22 stroke-width=%221%22 stroke-dasharray=%224 4%22/></svg>')", backgroundSize: '150px' }} />
        
        <div className="absolute top-6 left-4 right-4 flex justify-between items-center z-10">
          <button onClick={onBack} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform text-black">
            <ArrowLeftIcon className="w-5 h-5 rotate-180" />
          </button>
          <button onClick={e => toggleFav(item.id, e)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform">
            {isFavorite ? <HeartSolidIcon className="w-5 h-5 text-red-500" /> : <HeartOutlineIcon className="w-5 h-5 text-gray-400" />}
          </button>
        </div>

        <div className="absolute bottom-[-50px] left-1/2 -translate-x-1/2 w-64 h-64 rounded-full border-4 border-white overflow-hidden shadow-2xl bg-white">
          {item.image
            ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-7xl">🥗</div>
          }
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pt-16 pb-36 px-6">
        <div className="flex flex-col items-center text-center mb-6">
          <h1 className="text-2xl font-black text-gray-900 mb-2">{item.name}</h1>
          <div className="flex items-center gap-1.5 text-yellow-400 mb-3">
            <StarIcon className="w-4 h-4" />
            <span className="text-sm font-bold text-gray-800">{rating}</span>
            <span className="text-sm text-gray-400">({reviews} تقييم)</span>
          </div>
          <div className="mb-4 flex justify-center">
            <ItemPriceDisplay
              item={item}
              settings={settings}
              locale="ar"
              className="justify-center"
              priceClassName="text-lg font-black text-gray-900"
              saleClassName="text-lg font-black"
              compareClassName="text-sm text-gray-400 line-through"
            />
          </div>
          <div className="flex justify-center gap-6 w-full">
            <div className="flex flex-col items-center">
              <span className="text-gray-400 text-xs mb-1">الوزن</span>
              <span className="text-sm font-bold text-gray-800">{weight}g</span>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="flex flex-col items-center">
              <span className="text-gray-400 text-xs mb-1">السعرات</span>
              <span className="text-sm font-bold text-gray-800">{calories} kcal</span>
            </div>
            <div className="w-px h-8 bg-gray-200" />
            <div className="flex flex-col items-center">
              <span className="text-gray-400 text-xs mb-1">الوقت</span>
              <span className="text-sm font-bold text-gray-800">{prepTime} دقيقة</span>
            </div>
          </div>
        </div>

        {item.description && <p className="text-sm text-gray-500 leading-relaxed text-center mb-6 px-4">{item.description}</p>}

        {/* Option Groups */}
        {optionOnlyGroups.map(group => {
          const picked = new Set(selectedMap.get(String(group.id)) ?? []);
          const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
          const max = Math.max(1, Number(group.max_select ?? 1));
          const multi = max > 1;
          return (
            <section key={group.id} className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-black text-gray-900">{group.name}</h3>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${min > 0 ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-500"}`}>
                  {min > 0 ? "مطلوب" : "اختياري"}
                </span>
              </div>
              <div className="space-y-3">
                {(group.options ?? []).map(option => {
                  const id = normalizeOptionId(option.id);
                  const checked = picked.has(id);
                  return (
                    <label key={option.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] ${checked ? "bg-white shadow-sm" : "bg-[#F9F9F9] border-transparent"}`} style={checked ? { borderColor: primaryColor } : {}}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${checked ? "border-transparent" : "border-gray-300"}`} style={checked ? { backgroundColor: primaryColor } : {}}>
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
            <section key={group.id} className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-black text-gray-900">{group.name}</h3>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${min > 0 ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-500"}`}>
                  {min > 0 ? "مطلوب" : "اختياري"}
                </span>
              </div>
              {inputType === "text" ? (
                <textarea
                  value={String(preferencesMap[key] ?? "")}
                  onChange={e => setTextPref(group, e.target.value)}
                  placeholder="ملاحظات خاصة..."
                  className="w-full bg-[#F9F9F9] border border-transparent rounded-2xl p-4 text-sm outline-none transition-colors text-right resize-none"
                  style={{ ':focus': { borderColor: primaryColor } }}
                  rows={3}
                />
              ) : (
                <div className="space-y-3">
                  {(group.options ?? []).map(option => {
                    const val = String(option.value ?? option.id);
                    const checked = (Array.isArray(preferencesMap[key]) ? preferencesMap[key] : []).includes(val);
                    return (
                      <label key={option.id} className={`flex items-center p-4 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] ${checked ? "bg-white shadow-sm" : "bg-[#F9F9F9] border-transparent"}`} style={checked ? { borderColor: primaryColor } : {}}>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ml-3 ${checked ? "border-transparent" : "border-gray-300"}`} style={checked ? { backgroundColor: primaryColor } : {}}>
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

      {/* Fixed Bottom Action Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.05)] rounded-t-[30px] flex flex-col">
        {!orderingEnabled ? (
          <div className="px-6 pt-3 text-center text-sm font-bold text-amber-700">
            المطعم لا يستقبل طلبات حالياً
          </div>
        ) : !selectionValid ? (
          <div className="px-6 pt-3 text-center text-sm font-bold text-red-500">
            الرجاء إختيار الخيارات المطلوبة للإضافة للسلة
          </div>
        ) : null}
        <div className="pt-3 pb-6 px-6 flex items-center gap-4">
          <div className="flex items-center justify-between bg-[#F5F5F5] rounded-full px-2 py-2 w-32 border border-gray-100">
            <button disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-800 shadow-sm disabled:opacity-50 transition-all active:scale-95">
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="font-bold text-lg w-6 text-center">{qty}</span>
            <button onClick={() => setQty(q => q + 1)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-800 shadow-sm transition-all active:scale-95">
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>
          <button
            disabled={adding || !selectionValid || !orderingEnabled}
            onClick={handleAdd}
            className="flex-1 h-14 rounded-full font-bold text-white flex justify-center items-center shadow-lg active:scale-95 transition-all disabled:opacity-50"
            style={{ backgroundColor: primaryColor, boxShadow: `0 10px 20px -10px ${primaryColor}` }}
          >
            {adding ? "جاري الإضافة..." : orderingEnabled ? `أضف بـ ${formatPrice(totalPrice, settings, "en")}` : "الطلبات متوقفة"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PRODUCT CARD (Circular image "SnapEats" style)
// ─────────────────────────────────────────────
function ProductCard({ item, primaryColor, onPress, isFav, onToggleFav, settings, runtime, orderingEnabled = true }) {
  const { rating } = getItemMeta(item.id);
  const hasOptions = (item.optionGroups?.length > 0) || (item.option_groups?.length > 0);
  
  return (
    <div className="relative w-full bg-white rounded-3xl p-3 shadow-sm border border-gray-50 flex flex-col items-center cursor-pointer active:scale-95 transition-transform" onClick={onPress}>
      {/* Favorite Button */}
      <button onClick={e => onToggleFav(item.id, e)} className="absolute top-3 right-3 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-sm z-10 active:scale-90 text-gray-300">
        {isFav ? <HeartSolidIcon className="w-4 h-4 text-red-500" /> : <HeartOutlineIcon className="w-4 h-4" />}
      </button>

      {/* Quick Add Button */}
      {orderingEnabled ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (hasOptions) onPress();
            else runtime?.addToCart?.(item.id);
          }}
          className="absolute bottom-2 left-2 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-md active:scale-90 transition-transform z-10 border border-gray-50"
        >
          <PlusIcon className="w-4 h-4 text-gray-900" />
        </button>
      ) : null}

      {/* Image */}
      <div className="w-28 h-28 rounded-full overflow-hidden mb-3 shadow-md border-4 border-white relative z-0 mt-2">
        {item.image
          ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full bg-gray-100 flex items-center justify-center text-4xl">🥗</div>
        }
      </div>

      <h4 className="font-bold text-sm text-gray-900 text-center w-full truncate mb-1">{item.name}</h4>
      
      <div className="flex items-center gap-1 mb-2">
        <StarIcon className="w-3.5 h-3.5 text-[#F5A623]" />
        <span className="text-xs font-bold text-gray-700">{rating}</span>
      </div>

      <ItemPriceDisplay
        item={item}
        settings={settings}
        locale="ar"
        className="w-full justify-center"
        priceClassName="text-sm font-black text-center"
        saleClassName="text-sm font-black text-center"
        compareClassName="text-xs text-gray-400 line-through text-center"
        showBadge={false}
      />
    </div>
  );
}

// ─────────────────────────────────────────────
// CART ITEM CARD (SnapEats style)
// ─────────────────────────────────────────────
function CartItemCard({ line, updateQty, remove, primaryColor, settings }) {
  const item = line.item;
  if (!item) return null;
  const { weight } = getItemMeta(item.id);
  const unitPrice = Number(line.unitPrice || 0);
  const total = unitPrice * line.quantity;
  
  return (
    <div className="bg-white rounded-[24px] p-3 mb-4 shadow-sm border border-gray-50 flex items-center gap-3 relative" dir="ltr">
      <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0 shadow-sm border-2 border-white">
        {item.image
          ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full bg-gray-100 flex items-center justify-center text-3xl">🥗</div>
        }
      </div>
      
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <h4 className="font-bold text-sm text-gray-900 truncate mb-1 text-right">{item.name}</h4>
        <span className="text-xs text-gray-400 mb-2 text-right">~{weight}g</span>
        
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center bg-[#F9F9F9] rounded-full px-2 py-1 w-24 justify-between border border-gray-100">
            <button onClick={() => updateQty(line.id, line.quantity - 1)} className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-900">
              <MinusIcon className="w-3 h-3" />
            </button>
            <span className="text-xs font-bold text-gray-900">{line.quantity}</span>
            <button onClick={() => updateQty(line.id, line.quantity + 1)} className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-900">
              <PlusIcon className="w-3 h-3" />
            </button>
          </div>
          <span className="font-black text-sm text-gray-900">{formatPrice(total, settings, "en")}</span>
        </div>
      </div>

      <button onClick={() => remove(line.id)} className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-8 h-8 bg-[#1A1A1A] rounded-full flex items-center justify-center text-white shadow-lg active:scale-90 transition-transform">
        <TrashIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN TEMPLATE
// ─────────────────────────────────────────────
export default function FreshBistroTemplate({ menu, categories, settings, runtime, builder }) {
  const primaryColor = settings?.primaryColor || "#10B981";
  const extras = useMemo(() => resolveFreshBistroExtras(settings?.extras ?? {}, menu, settings), [settings, menu]);
  const logoUrl = settings?.logo || menu?.settings?.logo;
  const isBuilder = !!builder?.enabled;
  const orderingEnabled = isBuilder || Boolean(runtime?.orderingEnabled);
  const cartCount = Number(runtime?.cartCount || 0);

  // ── Navigation stack ──
  const [history, setHistory] = useState(["explore"]);
  const activePage = history[history.length - 1] || "explore";
  const [searchQ, setSearchQ] = useState("");
  const [activeTab, setActiveTab] = useState("explore");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");



  // General Review states
  const [generalRestaurantRating, setGeneralRestaurantRating] = useState(0);
  const [generalComment, setGeneralComment] = useState("");
  const [submittingGeneral, setSubmittingGeneral] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [generalSuccess, setGeneralSuccess] = useState(false);

  const [publicReviews, setPublicReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Live order status tracking in background
  const tracker = useOrderTracker({
    menuId: menu?.id,
    orderId: runtime?.lastOrderId,
    initialStatus: runtime?.lastOrderStatus,
    setOrderStatus: runtime?.setLastOrderStatus,
    sheetOpen: true, // Always poll in background if order is active
  });

  const [unreadNotifications, setUnreadNotifications] = useState(false);

  // Compile dynamic notifications list based on tracker.status history
  const dynamicNotifications = useMemo(() => {
    if (isBuilder || !runtime?.lastOrderId || !tracker.status) return [];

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
      sent: { title: "تم إرسال الطلب", message: "تم إرسال طلبك بنجاح وجاري مراجعته من قبل المطعم.", emoji: "📝" },
      accepted: { title: "تم قبول الطلب", message: "تم قبول طلبك من قبل المطعم وهو الآن بانتظار التحضير.", emoji: "👍" },
      preparing: { title: "طلبك قيد التحضير", message: "طلبك قيد التحضير في المطبخ الآن.", emoji: "🍳" },
      ready: { title: "طلبك جاهز للتسليم", message: "طلبك جاهز للتسليم الآن! بالهناء والشفاء.", emoji: "🛍️" },
      done: { title: "تم تسليم الطلب", message: "تم تسليم الطلب بنجاح. شكراً لطلبك!", emoji: "🎉" },
      cancelled: { title: "تم إلغاء الطلب", message: "للأسف، تم إلغاء طلبك من قبل المطعم.", emoji: "❌" },
    };

    return activeStatuses.map((status) => {
      const info = messages[status] || { title: "تحديث حالة الطلب", message: "حالة طلبك الحالية: " + status, emoji: "🔔" };
      let timeStr = "";
      if (runtime?.lastOrderPlacedAt) {
        const baseDate = new Date(runtime.lastOrderPlacedAt);
        const minutesOffset = { sent: 0, accepted: 2, preparing: 5, ready: 15, done: 25, cancelled: 1 };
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
        time: timeStr,
      };
    });
  }, [tracker.status, runtime?.lastOrderId, runtime?.lastOrderPlacedAt, isBuilder]);

  // Handle unread notification indicator based on tracker.status changes
  useEffect(() => {
    if (isBuilder || !tracker.status || !menu?.id) return;
    try {
      const lastViewed = window.localStorage.getItem(`safrah:last_viewed_status:${menu.id}`);
      if (lastViewed !== tracker.status) {
        setUnreadNotifications(true);
      } else {
        setUnreadNotifications(false);
      }
    } catch {}
  }, [tracker.status, menu?.id, isBuilder]);

  // Handle unread clearance when opening notifications tab
  useEffect(() => {
    if (activeTab === "notifications" && !isBuilder && tracker.status && menu?.id) {
       try { window.localStorage.setItem(`safrah:last_viewed_status:${menu.id}`, tracker.status); } catch {}
       setUnreadNotifications(false);
    }
  }, [activeTab, tracker.status, menu?.id, isBuilder]);

  useEffect(() => {
    if (activeTab === "reviews" && menu?.id) {
       setLoadingReviews(true);
       menuApi.getMenuRatings(menu.id, { per_page: 10 })
         .then(res => {
           if (res && Array.isArray(res.data)) {
             setPublicReviews(res.data);
           }
         })
         .catch(() => {})
         .finally(() => setLoadingReviews(false));
    }
  }, [activeTab, menu?.id]);

  const handleSubmitGeneralRating = async () => {
    setGeneralError("");
    if (generalRestaurantRating < 1) {
      setGeneralError("يرجى اختيار التقييم بالنجوم");
      return;
    }
    setSubmittingGeneral(true);
    try {
      await menuApi.submitPublicRating({
        menu_id: Number(menu?.id),
        restaurant_rating: generalRestaurantRating,
        service_rating: generalRestaurantRating, // simplified to one rating for bistro
        comment: generalComment.trim() || undefined,
        source: "fresh-bistro:general",
      });
      setGeneralSuccess(true);
      setGeneralRestaurantRating(0);
      setGeneralComment("");
    } catch (err) {
      setGeneralError(err?.message || "حدث خطأ أثناء إرسال التقييم");
    } finally {
      setSubmittingGeneral(false);
    }
  };

  const { favorites, toggleFav } = useFavorites(menu?.id, isBuilder);
  const { show: showOnboarding, dismiss: dismissOnboarding } = useOnboarding(menu?.id, isBuilder);

  const allItems = useMemo(
    () => (categories || []).flatMap((category) => (category.items || []).map((item) => normalizeMenuItem(item, category))),
    [categories],
  );

  const filteredItems = useMemo(() => {
    let items = allItems;
    if (selectedCategoryId !== "all") {
      items = items.filter(i => String(i.categoryId) === selectedCategoryId);
    }
    if (searchQ.trim()) {
      const q = searchQ.toLowerCase();
      items = items.filter(i => i.name.toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q));
    }
    return items;
  }, [allItems, searchQ, selectedCategoryId]);

  const navigateTo = useCallback((page) => {
    setHistory(prev => [...prev, page]);
  }, []);

  const navigateBack = useCallback(() => {
    setHistory(prev => prev.length > 1 ? prev.slice(0, -1) : prev);
  }, []);

  const navTab = useCallback((tab) => {
    setActiveTab(tab);
    setHistory([tab]);
    setSearchQ("");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // ─────────────────────────────────────────────
  // PAGE: ONBOARDING (SnapEats style)
  // ─────────────────────────────────────────────
  if (showOnboarding) {
    const featuredItem = allItems.find(i => i.image) || allItems[0];
    return (
      <div dir="rtl" className="fixed inset-0 z-[200] flex flex-col bg-white overflow-y-auto md:overflow-hidden text-center select-none">
        {/* Top curved banner with brand color */}
        <div 
          className="relative w-full h-[45%] flex-shrink-0 flex items-center justify-center overflow-hidden shadow-md" 
          style={{ 
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`, 
            borderBottomLeftRadius: '15%', 
            borderBottomRightRadius: '15%' 
          }}
        >
          {/* Subtle elegant pattern background */}
          <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><path d=%22M10,10 Q50,90 90,10%22 stroke=%22white%22 fill=%22none%22 stroke-width=%221.5%22/></svg>')", backgroundSize: '120px' }} />
          
          {/* Decorative floating blurred circles for premium look */}
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/10 blur-xl" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-black/10 blur-2xl" />

          {/* Centralized Featured Image with modern shadow and double border */}
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-40 h-40 sm:w-48 sm:h-48 rounded-full border-4 border-white overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.12)] bg-white p-1 transform transition-transform duration-500 hover:scale-105 z-10">
            <div className="w-full h-full rounded-full overflow-hidden">
              {featuredItem?.image 
                ? <img src={resolveAssetUrl(featuredItem.image)} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-gray-50 flex items-center justify-center text-6xl">🥗</div>
              }
            </div>
          </div>
        </div>

        {/* Text and Actions Section */}
        <div className="flex-1 flex flex-col justify-between px-6 pt-20 pb-6 min-h-0">
          <div className="flex-1 flex flex-col justify-center items-center max-w-sm mx-auto">
            {/* Elegant visual indicator */}
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-gray-100 bg-[#F9F9F9] text-emerald-500" style={{ color: primaryColor }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-snug mb-2 text-center">
              تصفح قائمتنا بكل سهولة!
            </h1>
            
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed text-center max-w-[280px]">
              {extras.heroTagline || "اطلب وجباتك المفضلة من سلطات وعصائر وأطباق صحية بنقرة واحدة."}
            </p>
          </div>

          <div className="w-full max-w-xs mx-auto flex-shrink-0 mt-4">
            {/* CTA Button */}
            <button
              onClick={dismissOnboarding}
              className="w-full h-12 sm:h-14 rounded-full font-bold text-sm sm:text-base text-white shadow-lg active:scale-95 hover:brightness-105 transition-all duration-200 flex items-center justify-center gap-2"
              style={{ backgroundColor: primaryColor, boxShadow: `0 8px 20px -8px ${primaryColor}` }}
            >
              <span>ابدأ الطلب</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 transform rotate-180">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>
            
            {/* Pagination Dots */}
            <div className="flex justify-center gap-1.5 mt-4">
              <div className="w-6 h-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
              <div className="w-1.5 h-1.5 rounded-full bg-gray-200" />
              <div className="w-1.5 h-1.5 rounded-full bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: EXPLORE (SnapEats style)
  // ─────────────────────────────────────────────
  function renderExplorePage() {
    return (
      <div className="flex flex-col gap-0 pb-28 pt-4 px-6 bg-[#FCFCFC] min-h-screen">
        
        {/* Header: Location & Logo & Bell */}
        <div className="flex items-center justify-between mb-6">
          {extras.restaurantLocation ? (
            <a 
              href={extras.locationUrl || (extras.restaurantLocation.startsWith('http') ? extras.restaurantLocation : `https://maps.google.com/?q=${encodeURIComponent(extras.restaurantLocation)}`)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 max-w-[60%] hover:opacity-80 active:scale-98 transition-all"
            >
              <MapPinIcon className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
              <span className="font-bold text-sm text-gray-900 truncate">{extras.restaurantLocation}</span>
            </a>
          ) : <div />}
          
          <div className="flex items-center gap-3">
             <button onClick={() => navTab("notifications")} className="w-10 h-10 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center relative active:scale-90 transition-transform">
                <BellOutlineIcon className="w-5 h-5 text-gray-700" />
                {unreadNotifications && <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full border-2 border-white" style={{ backgroundColor: primaryColor }} />}
             </button>
             {logoUrl ? (
               <div className="w-10 h-10 rounded-full overflow-hidden bg-white border border-gray-100 shadow-sm flex-shrink-0">
                 <img src={resolveAssetUrl(logoUrl)} alt="" className="w-full h-full object-contain" />
               </div>
             ) : (
               <div className="flex items-center gap-1 bg-[#F9F9F9] rounded-full p-1 border border-gray-100 shadow-sm">
                 <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-sm text-xs font-bold text-gray-900">
                   <BikeIcon className="w-4 h-4" style={{ color: primaryColor }} />
                   توصيل
                 </div>
               </div>
             )}
          </div>
        </div>

        {!orderingEnabled ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-bold text-amber-800">
            المطعم مغلق حالياً — لا يمكن تقديم طلبات جديدة
          </div>
        ) : null}

        {/* Banner */}
        {String(extras.bannerEnabled) !== "false" && (
          <div className="rounded-[28px] p-6 text-white mb-6 relative overflow-hidden flex items-center shadow-lg" style={{ backgroundColor: primaryColor, boxShadow: `0 10px 25px -10px ${primaryColor}` }}>
            <div className="absolute left-0 top-0 bottom-0 w-1/2 opacity-20" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><circle cx=%2220%22 cy=%2250%22 r=%2240%22 fill=%22none%22 stroke=%22white%22 stroke-width=%221%22/></svg>')", backgroundSize: 'cover' }} />
            <div className="relative z-10 w-2/3">
              <p className="text-xs font-medium text-white/80 mb-1">{extras.bannerBadge || "عرض حصري"}</p>
              <h3 className="text-2xl font-black mb-3">{extras.bannerTitle || "خصم حتى 70%"}</h3>
              <button className="bg-white rounded-full px-4 py-2 text-xs font-bold shadow-sm" style={{ color: primaryColor }}>
                {extras.bannerButtonText || "اطلب الآن"}
              </button>
            </div>
            {/* Cut image on the left */}
            {allItems[1]?.image && (
              <img src={resolveAssetUrl(allItems[1].image)} alt="" className="absolute -left-8 top-1/2 -translate-y-1/2 w-40 h-40 object-cover rounded-full border-4 border-white shadow-lg" />
            )}
          </div>
        )}

        {/* Search */}
        <div className="mb-6 relative">
          <SearchIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)}
            placeholder="عن ماذا تبحث اليوم؟"
            className="w-full bg-white rounded-full pr-12 pl-4 py-4 text-xs font-semibold outline-none shadow-sm border border-gray-50 focus:ring-2 transition-all"
            style={{ "--tw-ring-color": `${primaryColor}40` }}
          />
        </div>

        {/* Categories Chips */}
        {!searchQ && categories?.length > 0 && (
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar mb-2 px-1 sticky top-0 bg-[#FCFCFC] z-10 py-2">
            <div onClick={() => setSelectedCategoryId("all")} className="flex flex-col items-center gap-2 cursor-pointer flex-shrink-0 group">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border shadow-sm group-active:scale-95 ${selectedCategoryId === 'all' ? 'border-transparent text-white' : 'bg-white border-gray-50'}`} style={selectedCategoryId === 'all' ? { backgroundColor: primaryColor } : {}}>
                <GridIcon className={`w-6 h-6 ${selectedCategoryId === 'all' ? 'text-white' : 'text-gray-500'}`} />
              </div>
              <span className={`text-[11px] font-bold ${selectedCategoryId === 'all' ? 'text-gray-900' : 'text-gray-500'}`}>الكل</span>
            </div>
            {categories.map(c => {
              const active = selectedCategoryId === String(c.id);
              return (
                <div key={c.id} onClick={() => setSelectedCategoryId(String(c.id))} className="flex flex-col items-center gap-2 cursor-pointer flex-shrink-0 group">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border shadow-sm group-active:scale-95 ${active ? 'border-transparent text-white' : 'bg-white border-gray-50'}`} style={active ? { backgroundColor: primaryColor } : {}}>
                    {c.image 
                      ? <img src={resolveAssetUrl(c.image)} alt={c.name} className="w-8 h-8 object-contain" style={active ? { filter: 'brightness(0) invert(1)' } : {}} />
                      : <span className="text-2xl">{c.emoji || "🍽️"}</span>
                    }
                  </div>
                  <span className={`text-[11px] font-bold ${active ? 'text-gray-900' : 'text-gray-500'}`}>{c.name}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Products Display (Filtered or All) */}
        <div className="flex flex-col gap-8 pb-8 mt-4">
          {searchQ ? (
            <div>
              <h2 className="text-lg font-black text-gray-900 mb-4 px-1">نتائج البحث ({filteredItems.length})</h2>
              <div className="grid grid-cols-2 gap-4 pb-8">
                {filteredItems.map(item => (
                  <ProductCard
                    key={item.id} item={item} primaryColor={primaryColor} settings={settings} runtime={runtime}
                    orderingEnabled={orderingEnabled}
                    isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
                    onPress={() => navigateTo(`product:${item.id}`)}
                  />
                ))}
              </div>
            </div>
          ) : selectedCategoryId !== "all" ? (
            <div>
              <h2 className="text-lg font-black text-gray-900 mb-4 px-1">{categories.find(c => String(c.id) === selectedCategoryId)?.name}</h2>
              <div className="grid grid-cols-2 gap-4 pb-8">
                {filteredItems.map(item => (
                  <ProductCard
                    key={item.id} item={item} primaryColor={primaryColor} settings={settings} runtime={runtime}
                    orderingEnabled={orderingEnabled}
                    isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
                    onPress={() => navigateTo(`product:${item.id}`)}
                  />
                ))}
              </div>
            </div>
          ) : (
            categories?.map((cat) => {
              const catItems = allItems.filter((item) => item.categoryId === String(cat.id));
              if (!catItems.length) return null;
              return (
                <div key={cat.id}>
                  <h2 className="text-lg font-black text-gray-900 mb-4 px-1">{cat.name}</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {catItems.map((item) => (
                      <ProductCard
                        key={item.id} item={item} primaryColor={primaryColor} settings={settings} runtime={runtime}
                        orderingEnabled={orderingEnabled}
                        isFav={favorites.includes(String(item.id))} onToggleFav={toggleFav}
                        onPress={() => navigateTo(`product:${item.id}`)}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: NOTIFICATIONS
  // ─────────────────────────────────────────────
  function renderNotificationsPage() {
    return (
      <div className="flex flex-col bg-[#FCFCFC] min-h-screen pt-6 pb-28 px-6">
        <div className="flex items-center gap-4 mb-6">
           <button onClick={() => navTab("explore")} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-50 text-gray-900 active:scale-90 transition-transform">
             <ArrowLeftIcon className="w-5 h-5 rotate-180" />
           </button>
           <h2 className="text-xl font-black text-gray-900">الإشعارات</h2>
        </div>
        
        {dynamicNotifications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center mt-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <BellOutlineIcon className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-2">لا توجد إشعارات</h3>
            <p className="text-sm text-gray-500 mb-8 max-w-[240px]">ستظهر إشعارات تحديث حالة طلبك هنا بمجرد إتمام الطلب.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {dynamicNotifications.map((n, i) => (
               <div key={n.id} className={`p-4 rounded-[20px] border ${i === 0 ? "bg-white border-transparent shadow-sm" : "bg-[#F9F9F9] border-gray-100"} flex items-start gap-4 transition-all`}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 bg-white shadow-sm border border-gray-50 text-2xl">
                     {n.emoji}
                  </div>
                  <div className="flex-1">
                     <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-sm text-gray-900">{n.title}</h4>
                        <span className="text-[10px] text-gray-400 font-medium">{n.time}</span>
                     </div>
                     <p className="text-xs text-gray-500 leading-relaxed">{n.message}</p>
                  </div>
               </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: FAVORITES
  // ─────────────────────────────────────────────
  function renderFavoritesPage() {
    const favItems = allItems.filter(i => favorites.includes(String(i.id)));
    return (
      <div className="flex flex-col bg-[#FCFCFC] min-h-screen pt-6 pb-28 px-6">
        <h2 className="text-xl font-black text-gray-900 mb-6">مفضلاتك</h2>
        
        {favItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center mt-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <HeartOutlineIcon className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-2">لا يوجد مفضلات</h3>
            <p className="text-sm text-gray-500 mb-8 max-w-[240px]">قم بإضافة بعض الوجبات للمفضلة للوصول إليها بسرعة لاحقاً.</p>
            <button onClick={() => navTab("explore")} className="px-8 py-3.5 rounded-full font-bold text-white shadow-lg active:scale-95" style={{ backgroundColor: primaryColor }}>
              اكتشف القائمة
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {favItems.map(item => (
              <ProductCard
                key={item.id} item={item} primaryColor={primaryColor} settings={settings} runtime={runtime}
                orderingEnabled={orderingEnabled}
                isFav={true} onToggleFav={toggleFav}
                onPress={() => navigateTo(`product:${item.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: REVIEWS
  // ─────────────────────────────────────────────
  function renderReviewsPage() {
    return (
      <div className="flex flex-col bg-[#FCFCFC] min-h-screen pt-6 pb-28 px-6">
        <h2 className="text-xl font-black text-gray-900 mb-6">تقييم المطعم</h2>
        
        {generalSuccess ? (
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-50 flex flex-col items-center text-center mb-6 animate-in fade-in">
             <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center text-3xl mb-4">
               ❤️
             </div>
             <h3 className="text-lg font-black text-gray-900 mb-2">شكراً جزيلاً لتقييمك!</h3>
             <p className="text-sm text-gray-500 mb-6">تم استلام تقييمك بنجاح. نحن نقدر وقتك وملاحظاتك القيمة.</p>
             <button onClick={() => setGeneralSuccess(false)} className="px-6 py-2.5 rounded-full font-bold text-white text-xs shadow-md active:scale-95 transition-transform" style={{ backgroundColor: primaryColor }}>
               تقديم تقييم آخر
             </button>
          </div>
        ) : (
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-50 flex flex-col items-center text-center mb-6">
             <h3 className="text-lg font-bold text-gray-900 mb-2">ما رأيك في تجربتك؟</h3>
             <p className="text-sm text-gray-500 mb-6">شاركنا رأيك لنتمكن من تحسين خدماتنا</p>
             <div className="flex items-center gap-3 mb-6" dir="ltr">
               {[1,2,3,4,5].map(star => (
                  <button key={star} onClick={() => setGeneralRestaurantRating(star)} className="active:scale-90 transition-transform">
                    <StarIcon className={`w-10 h-10 transition-colors ${generalRestaurantRating >= star ? "text-yellow-400" : "text-gray-200"}`} />
                  </button>
               ))}
             </div>
             <textarea 
               value={generalComment} onChange={(e) => setGeneralComment(e.target.value)}
               placeholder="اكتب تعليقك هنا..." 
               className="w-full bg-[#F9F9F9] rounded-2xl p-4 text-sm outline-none resize-none mb-4 focus:ring-2 transition-all" 
               style={{ "--tw-ring-color": `${primaryColor}40` }} 
               rows={4} 
             />
             {generalError && <div className="text-red-500 text-xs font-bold mb-3">{generalError}</div>}
             <button 
               disabled={submittingGeneral}
               onClick={handleSubmitGeneralRating}
               className="w-full h-12 rounded-full font-bold text-white shadow-lg active:scale-95 transition-all disabled:opacity-50" 
               style={{ backgroundColor: primaryColor, boxShadow: `0 10px 25px -10px ${primaryColor}` }}
             >
               {submittingGeneral ? "جاري الإرسال..." : "إرسال التقييم"}
             </button>
          </div>
        )}
        
        <h3 className="text-base font-black text-gray-900 mb-4">آراء العملاء</h3>
        {loadingReviews ? (
          <div className="text-center text-gray-400 text-sm py-4">جاري تحميل الآراء...</div>
        ) : publicReviews.length === 0 ? (
          <div className="bg-[#F9F9F9] p-6 rounded-[20px] text-center border border-gray-50 text-gray-400 text-sm font-semibold">لا توجد تقييمات حتى الآن. كن أول من يقيّم تجربته!</div>
        ) : (
          <div className="flex flex-col gap-4">
             {publicReviews.map((rev) => (
               <div key={rev.id} className="bg-white p-4 rounded-[20px] shadow-sm border border-gray-50">
                  <div className="flex items-center justify-between mb-2">
                     <h4 className="font-bold text-sm text-gray-900">{rev.guest_name || "عميل مطعم سفرة"}</h4>
                     <div className="flex items-center gap-1" dir="ltr">
                        {[...Array(5)].map((_, idx) => (
                           <StarIcon key={idx} className={`w-3 h-3 ${idx < (rev.restaurant_rating || 0) ? "text-yellow-400" : "text-gray-200"}`} />
                        ))}
                     </div>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">{rev.comment || "تقييم ممتاز بدون تعليق."}</p>
                  <div className="text-[10px] text-gray-300 mt-2 font-medium">{new Date(rev.created_at).toLocaleDateString("ar-EG")}</div>
               </div>
             ))}
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: PROFILE / ABOUT
  // ─────────────────────────────────────────────
  function renderProfilePage() {
    return (
      <div className="flex flex-col bg-[#FCFCFC] min-h-screen pb-28">
        {/* Rich Header */}
        <div className="relative w-full h-48 bg-gray-900 flex-shrink-0">
          <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80')` }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FCFCFC] to-transparent" />
        </div>

        <div className="px-6 -mt-16 relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-28 h-28 rounded-[30px] overflow-hidden bg-white shadow-xl border-4 border-white flex justify-center items-center mb-4">
              {logoUrl ? <img src={resolveAssetUrl(logoUrl)} alt="" className="w-full h-full object-contain" /> : <span className="text-5xl">🥗</span>}
            </div>
            <h2 className="text-2xl font-black text-gray-900">{menu?.name || "مطعمنا"}</h2>
            {extras.restaurantLocation && <p className="text-gray-500 text-sm mt-1">{extras.restaurantLocation}</p>}
          </div>

          <div className="bg-white rounded-[24px] p-6 shadow-[0_5px_20px_rgba(0,0,0,0.03)] border border-gray-50 mb-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F9F9F9] flex items-center justify-center">
                <ClockIcon className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold mb-0.5">أوقات العمل</p>
                <p className="text-sm font-semibold text-gray-900">{extras.openingHours || "مفتوح على مدار الساعة"}</p>
              </div>
            </div>
            <div className="w-full h-px bg-gray-50" />
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F9F9F9] flex items-center justify-center">
                <PhoneIcon className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold mb-0.5">رقم التواصل</p>
                <p className="text-sm font-semibold text-gray-900">{extras.contactPhone || "غير متوفر"}</p>
              </div>
            </div>
            {extras.instagramUrl && (
              <>
                <div className="w-full h-px bg-gray-50" />
                <a href={extras.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 flex items-center justify-center shadow-sm">
                    <InstagramIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold mb-0.5">انستغرام</p>
                    <p className="text-sm font-semibold text-gray-900">تابعنا على انستغرام</p>
                  </div>
                </a>
              </>
            )}
          </div>

          {/* Location Map Placeholder */}
          {(extras.restaurantLocation || extras.locationUrl) && (
            <a 
              href={extras.locationUrl || (extras.restaurantLocation && extras.restaurantLocation.startsWith('http') ? extras.restaurantLocation : `https://maps.google.com/?q=${encodeURIComponent(extras.restaurantLocation || "")}`)}
              target="_blank" 
              rel="noreferrer" 
              className="block bg-white rounded-[24px] p-4 shadow-[0_5px_20px_rgba(0,0,0,0.03)] border border-gray-50 mb-6 relative overflow-hidden active:scale-[0.98] transition-transform"
            >
               <div className="w-full h-32 bg-gray-100 rounded-[16px] overflow-hidden relative">
                 <div className="absolute inset-0 opacity-50 bg-[url('https://maps.gstatic.com/mapfiles/api-3/images/cb_default.png')] bg-cover bg-center" />
                 <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg">
                     <MapPinIcon className="w-5 h-5 text-red-500" />
                   </div>
                 </div>
               </div>
               <p className="text-center font-bold text-sm text-gray-700 mt-4 line-clamp-1">{extras.restaurantLocation || "موقع المطعم"}</p>
            </a>
          )}

          {extras.aboutStory && (
            <div className="bg-white rounded-[24px] p-6 shadow-[0_5px_20px_rgba(0,0,0,0.03)] border border-gray-50">
              <h3 className="font-black text-gray-900 mb-3">قصتنا</h3>
              <p className="text-sm text-gray-500 leading-relaxed text-justify">{extras.aboutStory}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // PAGE: CART / ORDER
  // ─────────────────────────────────────────────
  function renderCartPage() {
    const lines = runtime?.cartLines || [];
    const subtotal = runtime?.cartTotal || 0;
    const total = subtotal;

    if (lines.length === 0) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#FCFCFC] min-h-screen text-center pb-32">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <ShoppingBagOutline className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-xl font-black text-gray-900 mb-2">سلتك فارغة</h2>
          <p className="text-sm text-gray-500 mb-8 max-w-[240px]">لم تقم بإضافة أي وجبات إلى سلتك حتى الآن.</p>
          <button onClick={() => navTab("explore")} className="px-8 py-3.5 rounded-full font-bold text-white shadow-lg active:scale-95" style={{ backgroundColor: primaryColor }}>
            تصفح القائمة
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col bg-[#FCFCFC] min-h-screen pt-6 pb-28 px-6">
        <div className="flex items-center justify-between mb-8">
          <button onClick={() => navTab("explore")} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-50 text-gray-900 active:scale-90 transition-transform">
            <ArrowLeftIcon className="w-5 h-5 rotate-180" />
          </button>
          <h2 className="text-lg font-black text-gray-900">الطلب</h2>
          <div className="w-10 h-10" />
        </div>

        <div className="flex-1 overflow-y-auto mb-6 no-scrollbar">
          {lines.map(line => (
            <CartItemCard 
              key={line.id} 
              line={line} 
              updateQty={runtime?.setQty} 
              remove={(id) => runtime?.setQty(id, 0)} 
              primaryColor={primaryColor} 
              settings={settings} 
            />
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-3 mb-8">
          <div className="flex justify-between text-sm font-semibold text-gray-500">
            <span>المجموع</span>
            <span>{formatPrice(subtotal, settings, "en")}</span>
          </div>
          <div className="flex justify-between text-base font-black text-gray-900 pt-3 border-t border-gray-100">
            <span>الإجمالي</span>
            <span>{formatPrice(total, settings, "en")}</span>
          </div>
        </div>

        {!orderingEnabled ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-bold text-amber-800">
            المطعم لا يستقبل طلبات حالياً
          </div>
        ) : null}
        <button
          disabled={!orderingEnabled}
          onClick={() => { if (!isBuilder && orderingEnabled) runtime?.setCheckoutOpen?.(true); }}
          className="w-full h-14 rounded-full font-bold text-white text-base flex justify-center items-center shadow-lg active:scale-95 transition-all disabled:opacity-50"
          style={{ backgroundColor: primaryColor, boxShadow: `0 10px 25px -10px ${primaryColor}` }}
        >
          {orderingEnabled ? "تأكيد الطلب" : "الطلبات متوقفة"}
        </button>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // RENDERER
  // ─────────────────────────────────────────────
  if (activePage.startsWith("product:")) {
    const id = activePage.split(":")[1];
    const item = allItems.find(i => String(i.id) === id);
    if (item) {
      return (
        <ProductDetailsPage
          item={item} runtime={runtime} primaryColor={primaryColor} settings={settings}
          orderingEnabled={orderingEnabled}
          onBack={navigateBack} onAdded={navigateBack}
          isFavorite={favorites.includes(String(item.id))} toggleFav={toggleFav}
        />
      );
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FCFCFC] text-right font-sans">
      {activeTab === "explore" && renderExplorePage()}
      {activeTab === "cart" && renderCartPage()}
      {activeTab === "favorites" && renderFavoritesPage()}
      {activeTab === "reviews" && renderReviewsPage()}
      {activeTab === "profile" && renderProfilePage()}
      {activeTab === "notifications" && renderNotificationsPage()}

      {/* Premium Curved Bottom Bar - Native App Style */}
      <div className="fixed bottom-0 left-0 right-0 z-50 pb-safe">
        {/* Backdrop Layer with filter drop-shadow to trace the curve */}
        <div 
          className="absolute top-0 left-0 right-0 h-[64px] flex items-end pointer-events-none select-none"
          style={{ filter: 'drop-shadow(0px -8px 20px rgba(0, 0, 0, 0.03))' }}
        >
          <div className="flex-1 h-[64px] bg-white border-t border-[#F3F4F6]" />
          <div className="w-24 h-[64px] flex-shrink-0 relative">
            <svg viewBox="0 0 96 64" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" preserveAspectRatio="none">
              <path d="M0 0 C 18 0, 24 36, 48 36 C 72 36, 78 0, 96 0 L 96 64 L 0 64 Z" fill="white" />
              <path d="M0 0 C 18 0, 24 36, 48 36 C 72 36, 78 0, 96 0" fill="none" stroke="#F3F4F6" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="flex-1 h-[64px] bg-white border-t border-[#F3F4F6]" />
        </div>
        
        {/* Safe Area Backdrop Fill */}
        <div className="absolute top-[64px] bottom-0 left-0 right-0 bg-white pointer-events-none" />

        {/* Buttons Layer */}
        <div className="relative w-full h-[64px] flex items-center justify-between px-6">
          <button onClick={() => navTab("explore")} className="relative flex flex-col items-center justify-center w-10 h-10 transition-all active:scale-90">
            {activeTab === "explore" 
              ? <>
                  <HomeSolidIcon className="w-6 h-6 mb-1 transition-all" style={{ color: primaryColor }} />
                  <div className="w-1.5 h-1.5 rounded-full absolute bottom-1" style={{ backgroundColor: primaryColor }} />
                </>
              : <HomeOutlineIcon className="w-6 h-6 text-gray-300 hover:text-gray-400 transition-colors" />
            }
          </button>
          
          <button onClick={() => navTab("favorites")} className="relative flex flex-col items-center justify-center w-10 h-10 transition-all active:scale-90">
            {activeTab === "favorites"
              ? <>
                  <HeartSolidIcon className="w-6 h-6 mb-1 transition-all" style={{ color: primaryColor }} />
                  <div className="w-1.5 h-1.5 rounded-full absolute bottom-1" style={{ backgroundColor: primaryColor }} />
                </>
              : <HeartOutlineIcon className="w-6 h-6 text-gray-300 hover:text-gray-400 transition-colors" />
            }
          </button>

          {/* Central Floating Cart Button */}
          <div className="relative flex flex-col items-center justify-center w-14 h-14 -mt-10">
            <button 
              onClick={() => navTab("cart")} 
              className="relative flex items-center justify-center rounded-full transition-all duration-300 active:scale-90 hover:scale-105"
              style={{ 
                width: activeTab === "cart" ? "58px" : "52px",
                height: activeTab === "cart" ? "58px" : "52px",
                backgroundColor: activeTab === "cart" ? primaryColor : "#FFFFFF",
                border: `2.5px solid ${primaryColor}`,
                boxShadow: activeTab === "cart" 
                  ? `0 12px 28px -4px ${primaryColor}80, 0 4px 12px ${primaryColor}20` 
                  : `0 4px 16px rgba(0, 0, 0, 0.08)`,
              }}
            >
              {activeTab === "cart"
                ? <CartSolidIcon className="w-6 h-6 text-white" />
                : <CartOutlineIcon className="w-6 h-6" style={{ color: primaryColor }} />
              }
              
              {cartCount > 0 && (
                <span 
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 rounded-full px-1.5 flex items-center justify-center text-[10px] font-black text-white border-2 border-white shadow-md animate-pulse"
                  style={{ backgroundColor: "#EF4444" }}
                >
                  {cartCount}
                </span>
              )}
            </button>
            {activeTab === "cart" && (
              <div className="w-1.5 h-1.5 rounded-full absolute -bottom-1" style={{ backgroundColor: primaryColor }} />
            )}
          </div>

          <button onClick={() => navTab("reviews")} className="relative flex flex-col items-center justify-center w-10 h-10 transition-all active:scale-90">
            {activeTab === "reviews"
              ? <>
                  <StarSolidIcon className="w-6 h-6 mb-1 transition-all" style={{ color: primaryColor }} />
                  <div className="w-1.5 h-1.5 rounded-full absolute bottom-1" style={{ backgroundColor: primaryColor }} />
                </>
              : <StarOutlineIcon className="w-6 h-6 text-gray-300 hover:text-gray-400 transition-colors" />
            }
          </button>
          
          <button onClick={() => navTab("profile")} className="relative flex flex-col items-center justify-center w-10 h-10 transition-all active:scale-90">
            {activeTab === "profile"
              ? <>
                  <UserSolidIcon className="w-6 h-6 mb-1 transition-all" style={{ color: primaryColor }} />
                  <div className="w-1.5 h-1.5 rounded-full absolute bottom-1" style={{ backgroundColor: primaryColor }} />
                </>
              : <UserOutlineIcon className="w-6 h-6 text-gray-300 hover:text-gray-400 transition-colors" />
            }
          </button>
        </div>
      </div>
    </div>
  );
}
