"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import ItemPriceDisplay from "../_shared/parts/ItemPriceDisplay";
import { useOrderTracker } from "../../components/menu/useOrderTracker";
import { menuApi } from "../../features/menu/menu.api";

// ─────────────────────────────────────────────
// PREMIUM SVG DECORATIVE ASSETS (Basil Leaves)
// ─────────────────────────────────────────────
const BasilLeaf = ({ className, style }) => (
  <svg
    className={className}
    style={style}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M50 15C50 15 25 35 25 60C25 75 35 85 50 85C65 85 75 75 75 60C75 35 50 15 50 15Z"
      fill="#4C7C4C"
    />
    <path
      d="M50 15C50 15 35 40 35 60C35 70 40 78 50 78"
      stroke="#6E9F6E"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M50 85V15"
      stroke="#3A5F3A"
      strokeWidth="2.5"
    />
    <path
      d="M50 45Q38 42 35 48"
      stroke="#3A5F3A"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M50 55Q62 52 65 58"
      stroke="#3A5F3A"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M50 65Q38 62 35 68"
      stroke="#3A5F3A"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

// ─────────────────────────────────────────────
// ELEGANT ICONS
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
const MapPinIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const ClockIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const TrashIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const PhoneIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
const InstagramIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>;
const HomeOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const HomeSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const UserOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const UserSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const ShoppingBagOutline = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const CartOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>;
const CartSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12Z"/></svg>;
const BellOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;
const MenuIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="14" y1="6" y2="6"/><line x1="4" x2="18" y1="18" y2="18"/></svg>;
const ChevronRightIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>;
const XIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
const CheckCircleIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>;

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function normalizeOptionId(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function getItemMeta(id) {
  const n = id ? String(id).charCodeAt(0) + String(id).charCodeAt(1 % String(id).length) : 0;
  return {
    rating: (4.2 + (n % 8) * 0.1).toFixed(1),
    reviews: 35 + (n * 13 % 240),
    time: 12 + (n % 18),
    calories: 180 + (n % 320),
    weight: 220 + (n % 120),
  };
}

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

function resolveProductOrbitExtras(extras, menu, settings) {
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

// ─────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────
function useFavorites(menuId, isBuilder) {
  const [favorites, setFavorites] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return [];
    try {
      return JSON.parse(window.localStorage.getItem(`safrah:fav:${menuId}`) || "[]");
    } catch {
      return [];
    }
  });

  const toggleFav = useCallback((itemId, e) => {
    e?.stopPropagation();
    if (isBuilder) return;
    setFavorites(prev => {
      const s = String(itemId);
      const next = prev.includes(s) ? prev.filter(i => i !== s) : [...prev, s];
      try {
        window.localStorage.setItem(`safrah:fav:${menuId}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [menuId, isBuilder]);

  return { favorites, toggleFav };
}

function useOnboarding(menuId, isBuilder) {
  const [show, setShow] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return false;
    try {
      return !window.localStorage.getItem(`safrah:product-orbit:onboarded:${menuId}`);
    } catch {
      return false;
    }
  });

  const dismiss = useCallback(() => {
    setShow(false);
    if (!isBuilder) {
      try {
        window.localStorage.setItem(`safrah:product-orbit:onboarded:${menuId}`, "1");
      } catch {}
    }
  }, [menuId, isBuilder]);

  return { show, dismiss };
}

// ─────────────────────────────────────────────
// ORDER STATUS TOAST HOOK
// ─────────────────────────────────────────────
function useOrderStatusToast() {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((data) => {
    setToast(data);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 4800);
  }, []);

  const dismissToast = useCallback(() => {
    clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);
  return { toast, showToast, dismissToast };
}

// ─────────────────────────────────────────────
// ORDER STATUS TOAST COMPONENT
// ─────────────────────────────────────────────
function StatusToast({ toast, dismiss }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -72, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -56, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="absolute top-4 left-3 right-3 z-[300] mx-auto max-w-sm"
          dir="rtl"
        >
          <div className="bg-gray-900/96 backdrop-blur-md text-white rounded-[22px] pl-3 pr-4 py-3.5 flex items-center gap-3 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 text-lg">
              {toast.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-black leading-tight">{toast.title}</p>
              {toast.message && <p className="text-[10px] text-white/60 mt-0.5 line-clamp-1">{toast.message}</p>}
            </div>
            <button
              onClick={dismiss}
              className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center flex-shrink-0 active:scale-90 transition-transform"
            >
              <XIcon className="w-3.5 h-3.5 text-white/80" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────
// PRODUCT DETAILS PAGE (Full Screen, Luxury)
// ─────────────────────────────────────────────
function ProductDetailsPage({ item, runtime, primaryColor, onBack, onAdded, isFavorite, toggleFav, settings, allItems, onNavigateToProduct, orderingEnabled = true }) {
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

  const selectedOptionIds = useMemo(() => {
    const ids = [];
    for (const a of selectedMap.values()) ids.push(...a);
    return [...new Set(ids)];
  }, [selectedMap]);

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

  // Related products logic (same category, excluding current)
  const relatedProducts = useMemo(() => {
    return allItems
      .filter(i => String(i.categoryId) === String(item.categoryId) && String(i.id) !== String(item.id))
      .slice(0, 4);
  }, [allItems, item]);

  function pick(group, optionId, checked) {
    const gid = String(group.id), max = Math.max(1, Number(group.max_select ?? 1)), multi = max > 1;
    setSelectedMap(prev => {
      const next = new Map(prev), cur = new Set(next.get(gid) ?? []);
      const id = normalizeOptionId(optionId);
      if (checked) {
        if (!multi) cur.clear();
        cur.add(id);
        if (multi && cur.size > max) {
          const a = [...cur];
          cur.clear();
          a.slice(a.length - max).forEach(k => cur.add(k));
        }
      } else {
        cur.delete(id);
      }
      next.set(gid, [...cur]);
      return next;
    });
  }

  function prefKey(g) {
    return String(g.preference_key ?? "").trim() || String(g.id);
  }

  function setTextPref(g, v) {
    setPreferencesMap(p => ({ ...p, [prefKey(g)]: v }));
  }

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
    setTimeout(() => {
      setAdding(false);
      onAdded?.();
    }, 350);
  }

  return (
    <div dir="rtl" className="absolute inset-0 bg-[#F8F8F6] flex flex-col overflow-hidden text-right">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <BasilLeaf className="absolute -top-12 -left-12 w-48 h-48 opacity-10 blur-[1px] pointer-events-none rotate-45" />

      {/* Header Bar */}
      <div className="flex items-center justify-between px-6 py-5 relative z-10">
        <button onClick={onBack} className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform text-gray-900 border border-gray-100">
          <ArrowLeftIcon className="w-5 h-5 rotate-180" />
        </button>
        <h2 className="text-lg font-black text-gray-900">تفاصيل الطبق</h2>
        <button onClick={e => toggleFav(item.id, e)} className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform border border-gray-100">
          {isFavorite ? <HeartSolidIcon className="w-5 h-5 text-red-500" /> : <HeartOutlineIcon className="w-5 h-5 text-gray-400" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-36">
        {/* Large Product Photography */}
        <div className="relative w-full h-[280px] flex items-center justify-center my-4">
          <div className="absolute w-[240px] h-[240px] rounded-full bg-black/5 blur-lg bottom-2" />
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className="w-[260px] h-[260px] rounded-full overflow-hidden border-4 border-white bg-white shadow-2xl relative z-10"
          >
            {item.image ? (
              <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl bg-gray-50">🍝</div>
            )}
          </motion.div>
        </div>

        {/* Name & Basic Meta */}
        <div className="flex flex-col items-center text-center mt-2 mb-6">
          <h1 className="text-2xl font-black text-gray-900 mb-2">{item.name}</h1>
          <div className="flex items-center gap-1 text-amber-500 mb-4 bg-white px-3 py-1 rounded-full border border-gray-50 shadow-sm">
            <StarIcon className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span className="text-sm font-bold text-gray-800">{rating}</span>
            <span className="text-xs text-gray-400">({reviews} تقييم)</span>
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

          {/* Luxury Nutrition/Prep details */}
          <div className="grid grid-cols-3 gap-2 w-full max-w-md bg-white p-4 rounded-3xl border border-gray-100 shadow-sm text-center">
            <div>
              <p className="text-gray-400 text-[10px] font-bold mb-1">الوزن</p>
              <p className="text-sm font-black text-gray-800">{weight} جم</p>
            </div>
            <div className="border-r border-gray-100">
              <p className="text-gray-400 text-[10px] font-bold mb-1">السعرات</p>
              <p className="text-sm font-black text-gray-800">{calories} سعرة</p>
            </div>
            <div className="border-r border-gray-100">
              <p className="text-gray-400 text-[10px] font-bold mb-1">التحضير</p>
              <p className="text-sm font-black text-gray-800">{prepTime} دقيقة</p>
            </div>
          </div>
        </div>

        {/* Short Description */}
        {item.description && (
          <div className="mb-6 bg-white p-5 rounded-3xl border border-gray-50 shadow-sm">
            <h3 className="text-sm font-black text-gray-900 mb-2">عن الطبق</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{item.description}</p>
          </div>
        )}

        {/* Custom ingredients list (rendered premium) */}
        {item.contents && (
          <div className="mb-6 bg-white p-5 rounded-3xl border border-gray-50 shadow-sm">
            <h3 className="text-sm font-black text-gray-900 mb-3">المكونات</h3>
            <div className="flex flex-wrap gap-2">
              {String(item.contents).split("\n").map((line, idx) => {
                const text = line.replace(/^[•\s-*]+/, "").trim();
                if (!text) return null;
                return (
                  <span key={idx} className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-100">
                    {text}
                  </span>
                );
              })}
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
            <section key={group.id} className="mb-6 bg-white p-5 rounded-3xl border border-gray-50 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-black text-gray-900">{group.name}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${min > 0 ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-500"}`}>
                  {min > 0 ? "مطلوب" : "اختياري"}
                </span>
              </div>
              <div className="space-y-3">
                {(group.options ?? []).map(option => {
                  const id = normalizeOptionId(option.id);
                  const checked = picked.has(id);
                  return (
                    <label key={option.id} className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${checked ? "bg-emerald-50/20 border-emerald-500" : "bg-gray-50/50 border-gray-100"}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${checked ? "border-transparent" : "border-gray-300"}`} style={checked ? { backgroundColor: primaryColor } : {}}>
                          {checked && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>
                        <span className="font-semibold text-xs text-gray-800">{option.name}</span>
                      </div>
                      {Number(option.price_delta) > 0 && (
                        <span className="text-xs font-bold text-gray-500">+{formatPrice(option.price_delta, settings, "en")}</span>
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
            <section key={group.id} className="mb-6 bg-white p-5 rounded-3xl border border-gray-50 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-black text-gray-900">{group.name}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${min > 0 ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-500"}`}>
                  {min > 0 ? "مطلوب" : "اختياري"}
                </span>
              </div>
              {inputType === "text" ? (
                <textarea
                  value={String(preferencesMap[key] ?? "")}
                  onChange={e => setTextPref(group, e.target.value)}
                  placeholder="ملاحظات خاصة (مثلاً: بدون بصل)..."
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs outline-none text-right resize-none focus:border-emerald-500 transition-colors"
                  rows={3}
                />
              ) : (
                <div className="space-y-3">
                  {(group.options ?? []).map(option => {
                    const val = String(option.value ?? option.id);
                    const checked = (Array.isArray(preferencesMap[key]) ? preferencesMap[key] : []).includes(val);
                    return (
                      <label key={option.id} className={`flex items-center p-3.5 rounded-2xl border transition-all cursor-pointer ${checked ? "bg-emerald-50/20 border-emerald-500" : "bg-gray-50/50 border-gray-100"}`}>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ml-3 ${checked ? "border-transparent" : "border-gray-300"}`} style={checked ? { backgroundColor: primaryColor } : {}}>
                          {checked && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>
                        <span className="font-semibold text-xs text-gray-800">{option.name}</span>
                        <input type={inputType === "multi" ? "checkbox" : "radio"} checked={checked} onChange={() => togglePrefOption(group, option)} className="sr-only" />
                      </label>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-black text-gray-900 mb-4 px-1">أطباق قد تعجبك</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
              {relatedProducts.map(rel => {
                const relMeta = getItemMeta(rel.id);
                return (
                  <div
                    key={rel.id}
                    onClick={() => onNavigateToProduct?.(rel.id)}
                    className="w-36 bg-white p-3 rounded-[24px] border border-gray-50 shadow-sm flex flex-col items-center flex-shrink-0 cursor-pointer active:scale-95 transition-transform"
                  >
                    <div className="w-20 h-20 rounded-full overflow-hidden mb-2 shadow-inner border border-gray-100">
                      {rel.image ? (
                        <img src={resolveAssetUrl(rel.image)} alt={rel.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-50 flex items-center justify-center text-3xl">🍝</div>
                      )}
                    </div>
                    <h4 className="font-bold text-[11px] text-gray-900 text-center truncate w-full mb-1">{rel.name}</h4>
                    <ItemPriceDisplay
                      item={rel}
                      settings={settings}
                      locale="ar"
                      className="justify-center"
                      priceClassName="text-[10px] font-black text-center"
                      saleClassName="text-[10px] font-black text-center"
                      compareClassName="text-[9px] text-gray-400 line-through text-center"
                      showBadge={false}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Fixed Action Bar at Bottom */}
      <div className="absolute bottom-0 left-0 right-0 bg-white shadow-[0_-12px_30px_rgba(0,0,0,0.06)] rounded-t-[36px] flex flex-col z-20 pb-safe">
        {!orderingEnabled ? (
          <div className="px-6 pt-3.5 text-center text-xs font-black text-amber-700 bg-amber-50/80 py-1">
            المطعم لا يستقبل طلبات حالياً
          </div>
        ) : !selectionValid ? (
          <div className="px-6 pt-3.5 text-center text-xs font-black text-red-500 bg-red-50/50 py-1">
            يرجى تحديد الخيارات المطلوبة لإتمام طلبك.
          </div>
        ) : null}
        <div className="pt-4 pb-6 px-6 flex items-center gap-4">
          <div className="flex items-center justify-between bg-gray-100 rounded-full px-1.5 py-1.5 w-[110px] border border-gray-200/50">
            <button
              disabled={qty <= 1}
              onClick={() => setQty(q => Math.max(1, q - 1))}
              className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-800 shadow-sm disabled:opacity-40 transition-all active:scale-95"
            >
              <MinusIcon className="w-3.5 h-3.5" />
            </button>
            <span className="font-black text-sm w-5 text-center">{qty}</span>
            <button
              onClick={() => setQty(q => q + 1)}
              className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-800 shadow-sm transition-all active:scale-95"
            >
              <PlusIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            disabled={adding || !selectionValid || !orderingEnabled}
            onClick={handleAdd}
            className="flex-1 h-14 rounded-full font-black text-white text-sm flex justify-center items-center shadow-lg active:scale-95 transition-all disabled:opacity-40"
            style={{ backgroundColor: primaryColor, boxShadow: `0 8px 24px -6px ${primaryColor}aa` }}
          >
            {adding ? "جاري الإضافة..." : orderingEnabled ? `إضافة للسلة • ${formatPrice(totalPrice, settings, "en")}` : "الطلبات متوقفة"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CART PAGE (Dedicated Premium View)
// ─────────────────────────────────────────────
function CartPage({ runtime, settings, primaryColor, onBack, isBuilder, orderingEnabled = true }) {
  const lines = runtime?.cartLines || [];
  const subtotal = runtime?.cartTotal || 0;
  const total = subtotal;

  if (lines.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#F8F8F6] min-h-screen text-center pb-32">
        <BasilLeaf className="absolute -top-12 -left-12 w-48 h-48 opacity-5 blur-[1px] pointer-events-none" />
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-md border border-gray-50">
          <ShoppingBagOutline className="w-9 h-9 text-gray-300" />
        </div>
        <h2 className="text-xl font-black text-gray-900 mb-2">سلتك فارغة</h2>
        <p className="text-xs text-gray-500 mb-8 max-w-[240px] leading-relaxed">اكتشف أطباقنا الفاخرة واملأ سلتك بالنكهات الرائعة.</p>
        <button onClick={onBack} className="px-8 py-3.5 rounded-full font-bold text-white text-sm shadow-md active:scale-95" style={{ backgroundColor: primaryColor }}>
          ابدأ الاستكشاف
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="absolute inset-0 bg-[#F8F8F6] flex flex-col overflow-hidden text-right">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 bg-[#F8F8F6] relative z-10 border-b border-gray-100">
        <button onClick={onBack} className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform text-gray-900 border border-gray-100">
          <ArrowLeftIcon className="w-5 h-5 rotate-180" />
        </button>
        <h2 className="text-lg font-black text-gray-900">سلة الطلبات</h2>
        <div className="w-11" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 pt-4 pb-40">
        {/* Cart items list */}
        <div className="space-y-4 mb-6">
          {lines.map((line) => {
            const item = line.item;
            if (!item) return null;
            const { weight } = getItemMeta(item.id);
            const lineTotal = Number(line.unitPrice || item.price) * line.quantity;

            return (
              <div key={line.id} className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex items-center gap-4 relative">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-50 shadow-inner border border-gray-100 flex-shrink-0">
                  {item.image ? (
                    <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🍝</div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-xs text-gray-900 truncate mb-0.5">{item.name}</h4>
                  <span className="text-[10px] text-gray-400 font-bold">~{weight} جم</span>
                  
                  {/* Selected Options Summary */}
                  {line.optionIds?.length > 0 && (
                    <div className="text-[9px] text-emerald-700 mt-1 font-bold">
                      {runtime?.resolveSelectedOptions?.(item, line.optionIds).map(o => o.name).join(" + ")}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center bg-gray-50 rounded-full px-1 py-1 w-[90px] justify-between border border-gray-100">
                      <button
                        onClick={() => runtime?.setQty?.(line.id, line.quantity - 1)}
                        className="w-7 h-7 bg-white rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 shadow-sm"
                      >
                        <MinusIcon className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black text-gray-900">{line.quantity}</span>
                      <button
                        onClick={() => runtime?.setQty?.(line.id, line.quantity + 1)}
                        className="w-7 h-7 bg-white rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 shadow-sm"
                      >
                        <PlusIcon className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-black text-sm text-gray-900">{formatPrice(lineTotal, settings, "en")}</span>
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => runtime?.setQty?.(line.id, 0)}
                  className="absolute left-3 top-3 w-7 h-7 bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full flex items-center justify-center transition-colors border border-gray-100"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fixed Checkout Summary Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white shadow-[0_-12px_30px_rgba(0,0,0,0.06)] rounded-t-[32px] p-5 z-20">
        <div className="space-y-3.5 mb-6">
          <div className="flex justify-between text-xs font-bold text-gray-400">
            <span>مجموع الطلبات</span>
            <span>{formatPrice(subtotal, settings, "en")}</span>
          </div>
          <div className="flex justify-between text-xs font-bold text-gray-400">
            <span>التوصيل</span>
            <span className="text-emerald-600">مجاني</span>
          </div>
          <div className="w-full h-px bg-gray-100" />
          <div className="flex justify-between text-base font-black text-gray-900">
            <span>المجموع النهائي</span>
            <span>{formatPrice(total, settings, "en")}</span>
          </div>
        </div>

        {!orderingEnabled ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs font-bold text-amber-800">
            المطعم لا يستقبل طلبات حالياً
          </div>
        ) : null}
        <button
          disabled={!orderingEnabled}
          onClick={() => {
            if (!isBuilder && orderingEnabled) runtime?.setCheckoutOpen?.(true);
          }}
          className="w-full h-14 rounded-full font-black text-white text-sm flex justify-center items-center shadow-lg active:scale-95 transition-all disabled:opacity-40"
          style={{ backgroundColor: primaryColor, boxShadow: `0 8px 24px -6px ${primaryColor}aa` }}
        >
          {orderingEnabled ? "تأكيد وإتمام الطلب" : "الطلبات متوقفة"}
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// FAVORITES PAGE (Dedicated Premium View)
// ─────────────────────────────────────────────
function FavoritesPage({ favorites, allItems, settings, primaryColor, onBack, toggleFav, navigateTo }) {
  const favItems = allItems.filter(i => favorites.includes(String(i.id)));

  return (
    <div dir="rtl" className="absolute inset-0 bg-[#F8F8F6] flex flex-col overflow-hidden text-right">
      <BasilLeaf className="absolute -bottom-12 -right-12 w-48 h-48 opacity-5 blur-[1px] pointer-events-none rotate-90" />
      
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 bg-[#F8F8F6] relative z-10 border-b border-gray-100">
        <button onClick={onBack} className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform text-gray-900 border border-gray-100">
          <ArrowLeftIcon className="w-5 h-5 rotate-180" />
        </button>
        <h2 className="text-lg font-black text-gray-900">المفضلة</h2>
        <div className="w-11" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 pb-28">
        {favItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-24">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-md border border-gray-50">
              <HeartOutlineIcon className="w-9 h-9 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-2">لا توجد مفضلات</h3>
            <p className="text-xs text-gray-500 mb-8 max-w-[240px] leading-relaxed">احفظ أطباقك المفضلة هنا للوصول إليها وطلبها بسرعة فائقة.</p>
            <button onClick={onBack} className="px-8 py-3.5 rounded-full font-bold text-white text-xs shadow-md active:scale-95" style={{ backgroundColor: primaryColor }}>
              اكتشف القائمة
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {favItems.map(item => {
              const { rating } = getItemMeta(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => navigateTo(`product:${item.id}`)}
                  className="bg-white rounded-3xl p-4 shadow-sm border border-gray-50 flex flex-col items-center cursor-pointer active:scale-[0.97] transition-all relative group"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFav(item.id, e);
                    }}
                    className="absolute top-3 right-3 w-8 h-8 bg-white border border-gray-100 rounded-full flex items-center justify-center shadow-sm z-10 active:scale-90"
                  >
                    <HeartSolidIcon className="w-4 h-4 text-red-500" />
                  </button>

                  <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-50 shadow-md border-2 border-white mb-3">
                    {item.image ? (
                      <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🥗</div>
                    )}
                  </div>

                  <h4 className="font-black text-xs text-gray-900 text-center w-full truncate mb-1">{item.name}</h4>
                  
                  <div className="flex items-center gap-1 mb-3">
                    <StarIcon className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-[10px] font-black text-gray-700">{rating}</span>
                  </div>

                  <ItemPriceDisplay
                    item={item}
                    settings={settings}
                    locale="ar"
                    className="justify-center"
                    priceClassName="text-xs font-black text-center"
                    saleClassName="text-xs font-black text-center"
                    compareClassName="text-[10px] text-gray-400 line-through text-center"
                    showBadge={false}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PROFILE & STORY PAGE (Dedicated View)
// ─────────────────────────────────────────────
function ProfilePage({ menu, settings, extras, primaryColor, onBack, activeTab, navTab, isBuilder }) {
  const logoUrl = settings?.logo || menu?.settings?.logo;

  return (
    <div dir="rtl" className="absolute inset-0 bg-[#F8F8F6] flex flex-col overflow-hidden text-right">
      {/* Cover Image Banner */}
      <div className="relative w-full h-44 bg-gray-900 flex-shrink-0">
        <div
          className="absolute inset-0 opacity-40 bg-cover bg-center"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#F8F8F6] to-transparent" />
        <button onClick={onBack} className="absolute top-5 right-5 w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-md active:scale-95 text-gray-900 border border-white/20">
          <ArrowLeftIcon className="w-5 h-5 rotate-180" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-28 -mt-12 relative z-10">
        {/* Restaurant Identity */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-24 h-24 rounded-3xl overflow-hidden bg-white shadow-xl border-4 border-white flex justify-center items-center mb-3">
            {logoUrl ? (
              <img src={resolveAssetUrl(logoUrl)} alt="" className="w-full h-full object-contain" />
            ) : (
              <span className="text-4xl">🥗</span>
            )}
          </div>
          <h2 className="text-xl font-black text-gray-900">{menu?.name || "مطعمنا الفاخر"}</h2>
          {extras.restaurantLocation && <p className="text-xs text-gray-400 font-bold mt-1">{extras.restaurantLocation}</p>}
        </div>

        {/* Contact & Hours Info */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600">
              <ClockIcon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold">أوقات العمل</p>
              <p className="text-xs font-black text-gray-800">{extras.openingHours || "09:00 ص — 11:00 م"}</p>
            </div>
          </div>
          
          <div className="w-full h-px bg-gray-50" />
          
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600">
              <PhoneIcon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold">رقم التواصل</p>
              <p className="text-xs font-black text-gray-800">{extras.contactPhone || "غير متوفر"}</p>
            </div>
          </div>

          {extras.instagramUrl && (
            <>
              <div className="w-full h-px bg-gray-50" />
              <a href={extras.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 flex items-center justify-center text-white">
                  <InstagramIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold">انستغرام</p>
                  <p className="text-xs font-black text-gray-800 group-hover:text-emerald-600 transition-colors">تابعنا للحصول على العروض اليومية</p>
                </div>
              </a>
            </>
          )}
        </div>

        {(extras.restaurantLocation || extras.locationUrl) && (
          <a
            href={extras.locationUrl || (extras.restaurantLocation?.startsWith("http") ? extras.restaurantLocation : `https://maps.google.com/?q=${encodeURIComponent(extras.restaurantLocation || "")}`)}
            target="_blank"
            rel="noreferrer"
            className="mb-6 block rounded-3xl border border-gray-100 bg-white p-4 shadow-sm active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-600">
                <MapPinIcon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400">الموقع</p>
                <p className="text-xs font-black text-gray-800">{extras.restaurantLocation || "عرض على الخريطة"}</p>
              </div>
            </div>
          </a>
        )}

        {/* Story */}
        {extras.aboutStory && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 mb-6">
            <h3 className="font-black text-sm text-gray-900 mb-3">قصتنا</h3>
            <p className="text-xs text-gray-500 leading-relaxed text-justify">{extras.aboutStory}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// NOTIFICATIONS PAGE (Status Updates)
// ─────────────────────────────────────────────
function NotificationsPage({ dynamicNotifications, unreadNotifications, onBack, primaryColor }) {
  return (
    <div dir="rtl" className="absolute inset-0 bg-[#F8F8F6] flex flex-col overflow-hidden text-right">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 bg-[#F8F8F6] relative z-10 border-b border-gray-100">
        <button onClick={onBack} className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform text-gray-900 border border-gray-100">
          <ArrowLeftIcon className="w-5 h-5 rotate-180" />
        </button>
        <h2 className="text-lg font-black text-gray-900">الإشعارات</h2>
        <div className="w-11" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 pb-28">
        {dynamicNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-24">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-md border border-gray-50">
              <BellOutlineIcon className="w-9 h-9 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-2">لا توجد إشعارات</h3>
            <p className="text-xs text-gray-500 max-w-[240px] leading-relaxed">ستصلك هنا تحديثات فورية حول حالة طلبك بمجرد اعتماده.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {dynamicNotifications.map((n, i) => (
              <div key={n.id} className={`p-4 rounded-3xl border ${i === 0 ? "bg-white border-transparent shadow-sm" : "bg-gray-50/50 border-gray-100"} flex items-start gap-4`}>
                <div className="w-11 h-11 rounded-full flex items-center justify-center bg-white shadow-sm border border-gray-100 text-2xl flex-shrink-0">
                  {n.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-black text-xs text-gray-900">{n.title}</h4>
                    <span className="text-[9px] text-gray-400 font-bold">{n.time}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// RATING PAGE (Dedicated Premium View)
// ─────────────────────────────────────────────
function RatingPage({ menu, settings, primaryColor, onBack }) {
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [serviceRating, setServiceRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (restaurantRating < 1 || serviceRating < 1) {
      setError("يرجى تحديد تقييم الطعام والخدمة بالنجوم");
      return;
    }
    setSubmitting(true);
    try {
      await menuApi.submitPublicRating({
        menu_id: Number(menu?.id),
        restaurant_rating: restaurantRating,
        service_rating: serviceRating,
        comment: comment.trim() || undefined,
        source: "product-orbit:rating-page",
      });
      setSuccess(true);
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء إرسال تقييمك");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="absolute inset-0 bg-[#F8F8F6] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <BasilLeaf className="absolute -top-12 -left-12 w-48 h-48 opacity-10 blur-[1px] pointer-events-none rotate-45" />
        <BasilLeaf className="absolute -bottom-12 -right-12 w-48 h-48 opacity-10 blur-[1px] pointer-events-none rotate-90" />

        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6 shadow-md border border-emerald-100 text-4xl relative z-10 animate-bounce">
          🎉
        </div>
        <h2 className="text-xl font-black text-gray-900 mb-2 relative z-10">شكراً لتقييمك!</h2>
        <p className="text-xs text-gray-500 mb-8 max-w-[260px] leading-relaxed relative z-10">
          يسعدنا تلقي ملاحظاتك القيمة دائماً لتحسين جودة خدمتنا.
        </p>
        <button
          onClick={() => {
            setSuccess(false);
            setRestaurantRating(0);
            setServiceRating(0);
            setComment("");
          }}
          className="px-8 py-3.5 rounded-full font-black text-white text-xs shadow-lg active:scale-95 transition-all relative z-10"
          style={{ backgroundColor: primaryColor, boxShadow: `0 8px 24px -6px ${primaryColor}aa` }}
        >
          تقديم تقييم آخر
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="absolute inset-0 bg-[#F8F8F6] flex flex-col overflow-hidden text-right">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <BasilLeaf className="absolute -top-12 -left-12 w-48 h-48 opacity-10 blur-[1px] pointer-events-none rotate-45" />
      <BasilLeaf className="absolute -bottom-12 -right-12 w-48 h-48 opacity-10 blur-[1px] pointer-events-none rotate-90" />

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 bg-[#F8F8F6] relative z-10 border-b border-gray-100">
        <button onClick={onBack} className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform text-gray-900 border border-gray-100">
          <ArrowLeftIcon className="w-5 h-5 rotate-180" />
        </button>
        <h2 className="text-lg font-black text-gray-900">تقييم التجربة</h2>
        <div className="w-11" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 pb-28 relative z-10">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6 flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl mb-3 shadow-inner">
            ⭐
          </div>
          <h3 className="font-black text-sm text-gray-900 mb-1">ساعدنا في تحسين جودة الطعام والخدمة</h3>
          <p className="text-[10px] text-gray-400">رأيك يهمنا لبناء تجربة طعام استثنائية</p>
        </div>

        {/* Restaurant Rating */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
          <h4 className="font-black text-xs text-gray-800 mb-3">تقييم المطعم والطعام</h4>
          <div className="flex gap-3.5 justify-center" dir="ltr">
            {[1, 2, 3, 4, 5].map(star => {
              const active = restaurantRating >= star;
              return (
                <button key={star} onClick={() => setRestaurantRating(star)} className="active:scale-90 transition-all duration-150">
                  {active ? (
                    <StarSolidIcon className="w-9 h-9 text-amber-400 fill-amber-400 filter drop-shadow-[0_2px_4px_rgba(251,191,36,0.2)]" />
                  ) : (
                    <StarOutlineIcon className="w-9 h-9 text-gray-300" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Service Rating */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
          <h4 className="font-black text-xs text-gray-800 mb-3">تقييم الخدمة والتوصيل</h4>
          <div className="flex gap-3.5 justify-center" dir="ltr">
            {[1, 2, 3, 4, 5].map(star => {
              const active = serviceRating >= star;
              return (
                <button key={star} onClick={() => setServiceRating(star)} className="active:scale-90 transition-all duration-150">
                  {active ? (
                    <StarSolidIcon className="w-9 h-9 text-amber-400 fill-amber-400 filter drop-shadow-[0_2px_4px_rgba(251,191,36,0.2)]" />
                  ) : (
                    <StarOutlineIcon className="w-9 h-9 text-gray-300" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comment field */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6">
          <h4 className="font-black text-xs text-gray-800 mb-3">ملاحظات إضافية</h4>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="اكتب ملاحظة سريعة حول تجربتك (اختياري)..."
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs outline-none resize-none transition-all text-right focus:bg-white focus:border-gray-300"
            rows={3}
          />
        </div>

        {error && <p className="text-red-500 text-[10px] font-bold mb-4 text-center">{error}</p>}

        <button
          disabled={submitting}
          onClick={handleSubmit}
          className="w-full h-14 rounded-full font-black text-white text-sm flex justify-center items-center shadow-lg active:scale-95 transition-all disabled:opacity-40"
          style={{ backgroundColor: primaryColor, boxShadow: `0 8px 24px -6px ${primaryColor}aa` }}
        >
          {submitting ? "جاري الإرسال..." : "إرسال التقييم"}
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN PREMIUM TEMPLATE COMPONENT
// ─────────────────────────────────────────────
export default function ProductOrbitTemplate({ menu, categories, settings, runtime, builder }) {
  const primaryColor = settings?.primaryColor || "#10B981";
  const extras = useMemo(() => resolveProductOrbitExtras(settings?.extras ?? {}, menu, settings), [settings, menu]);
  const logoUrl = settings?.logo || menu?.settings?.logo;
  const isBuilder = !!builder?.enabled;
  const orderingEnabled = isBuilder || Boolean(runtime?.orderingEnabled);
  const cartCount = Number(runtime?.cartCount || 0);

  // Background style configuration
  const bgStyle = extras.backgroundStyle || "light-neutral";
  const bgClass = bgStyle === "dark" ? "bg-gray-900 text-white" : "bg-[#F4F4F2] text-gray-900";
  const curvedShapeColor = extras.curvedShapeColor || "#0D0D0C";

  // Navigation Stack
  const [history, setHistory] = useState(["explore"]);
  const activePage = history[history.length - 1] || "explore";
  const [activeTab, setActiveTab] = useState("explore");

  // Onboarding Hooks
  const { show: showOnboarding, dismiss: dismissOnboarding } = useOnboarding(menu?.id, isBuilder);

  // Category and Item States
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  // Search input state
  const [searchQuery, setSearchQuery] = useState("");

  // Map all products to flat array
  const allItems = useMemo(
    () => (categories || []).flatMap((category) => (category.items || []).map((item) => normalizeMenuItem(item, category))),
    [categories],
  );

  // Available categories with items
  const activeCategories = useMemo(() => {
    return (categories || []).filter(c => c.items && c.items.length > 0);
  }, [categories]);

  // Set initial category to the first one with items
  useEffect(() => {
    if (activeCategories.length > 0 && selectedCategoryId === "all") {
      setSelectedCategoryId(String(activeCategories[0].id));
    }
  }, [activeCategories, selectedCategoryId]);

  // Current category name
  const currentCategoryName = useMemo(() => {
    if (selectedCategoryId === "all") return "كل الأطباق";
    const found = activeCategories.find(c => String(c.id) === selectedCategoryId);
    return found ? found.name : "القائمة";
  }, [selectedCategoryId, activeCategories]);

  // Filter items in the current active category
  const orbitItems = useMemo(() => {
    let items = allItems;
    if (selectedCategoryId !== "all") {
      items = items.filter(i => String(i.categoryId) === selectedCategoryId);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(i => i.name.toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q));
    }
    return items;
  }, [allItems, selectedCategoryId, searchQuery]);

  // Active Orbit Product Index
  const [activeIndex, setActiveIndex] = useState(0);

  // Reset index when category or search changes
  useEffect(() => {
    setActiveIndex(0);
  }, [selectedCategoryId, searchQuery]);

  const activeProduct = useMemo(() => {
    if (orbitItems.length === 0) return null;
    return orbitItems[activeIndex % orbitItems.length] || orbitItems[0];
  }, [orbitItems, activeIndex]);

  // Favorites Hook
  const { favorites, toggleFav } = useFavorites(menu?.id, isBuilder);

  // Navigation handlers
  const navigateTo = useCallback((page) => {
    setHistory(prev => [...prev, page]);
  }, []);

  const navigateBack = useCallback(() => {
    setHistory(prev => prev.length > 1 ? prev.slice(0, -1) : prev);
  }, []);

  const navigateToProduct = useCallback((productId) => {
    setHistory((prev) => {
      const base = prev[prev.length - 1]?.startsWith("product:") ? prev.slice(0, -1) : prev;
      return [...base, `product:${productId}`];
    });
  }, []);

  const navTab = useCallback((tab) => {
    setActiveTab(tab);
    setHistory([tab]);
    setSearchQuery("");
  }, []);

  // Notifications Tracker in Background
  const tracker = useOrderTracker({
    menuId: menu?.id,
    orderId: runtime?.lastOrderId,
    initialStatus: runtime?.lastOrderStatus,
    setOrderStatus: runtime?.setLastOrderStatus,
    sheetOpen: true,
  });

  // Order status toast
  const { toast: statusToast, showToast, dismissToast } = useOrderStatusToast();
  const prevStatusRef = useRef(null);

  useEffect(() => {
    if (!tracker.status || isBuilder || tracker.status === prevStatusRef.current) return;
    prevStatusRef.current = tracker.status;
    const messages = {
      sent:      { title: 'تم إرسال طلبك بنجاح', message: 'جاري مراجعة الطلب من قبل المطبخ.', emoji: '📝' },
      accepted:  { title: 'تم قبول طلبك', message: 'طلبك بانتظار التحضير الآن.', emoji: '👍' },
      preparing: { title: 'طلبك قيد التحضير', message: 'طاهينا يحضّر طبقك بكل حب.', emoji: '🍳' },
      ready:     { title: 'طلبك جاهز!', message: 'تفضّل، طلبك لذيذ وبانتظارك.', emoji: '🛍️' },
      done:      { title: 'تم تسليم الطلب', message: 'بالهناء والشفاء! نتطلع لخدمتك.', emoji: '🎉' },
      cancelled: { title: 'تم إلغاء الطلب', message: 'للأسف تم إلغاء طلبك من قبل المطعم.', emoji: '❌' },
    };
    const info = messages[tracker.status];
    if (info) showToast({ id: tracker.status, ...info });
  }, [tracker.status, isBuilder, showToast]);

  const [unreadNotifications, setUnreadNotifications] = useState(false);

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
      sent: { title: "تم إرسال الطلب", message: "تم إرسال طلبك بنجاح وجاري مراجعته من قبل المطبخ.", emoji: "📝" },
      accepted: { title: "تم قبول الطلب", message: "تم قبول طلبك وهو الآن بانتظار التحضير.", emoji: "👍" },
      preparing: { title: "طلبك قيد التحضير", message: "طاهينا يحضّر طبقك بكل حب الآن.", emoji: "🍳" },
      ready: { title: "طلبك جاهز للتسليم", message: "طلبك جاهز ولذيذ بانتظارك الآن!", emoji: "🛍️" },
      done: { title: "تم تسليم الطلب", message: "بالهناء والشفاء! نتطلع لخدمتك مجدداً.", emoji: "🎉" },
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

  useEffect(() => {
    if (isBuilder || !tracker.status || !menu?.id) return;
    try {
      const lastViewed = window.localStorage.getItem(`safrah:orbit:last_viewed_status:${menu.id}`);
      if (lastViewed !== tracker.status) {
        setUnreadNotifications(true);
      } else {
        setUnreadNotifications(false);
      }
    } catch {}
  }, [tracker.status, menu?.id, isBuilder]);

  useEffect(() => {
    if (activeTab === "notifications" && !isBuilder && tracker.status && menu?.id) {
       try {
         window.localStorage.setItem(`safrah:orbit:last_viewed_status:${menu.id}`, tracker.status);
       } catch {}
       setUnreadNotifications(false);
    }
  }, [activeTab, tracker.status, menu?.id, isBuilder]);

  // Swipe gesture hooks (simplified custom swipe detection)
  const touchStartY = useRef(0);
  const touchStartX = useRef(0);

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const diffY = touchStartY.current - e.changedTouches[0].clientY;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;

    // We detect vertical swipe for rotating the orbit
    if (Math.abs(diffY) > 50 && Math.abs(diffY) > Math.abs(diffX)) {
      if (diffY > 0) {
        // Swipe Up -> Next product
        rotateNext();
      } else {
        // Swipe Down -> Prev product
        rotatePrev();
      }
    }
  };

  const rotateNext = () => {
    if (orbitItems.length <= 1) return;
    setActiveIndex(prev => (prev + 1) % orbitItems.length);
  };

  const rotatePrev = () => {
    if (orbitItems.length <= 1) return;
    setActiveIndex(prev => (prev - 1 + orbitItems.length) % orbitItems.length);
  };

  // ─────────────────────────────────────────────
  // PAGE: ONBOARDING SCREEN
  // ─────────────────────────────────────────────
  if (showOnboarding) {
    const onboardingHeroImage = extras.onboardingHeroImage || allItems.find(i => i.image)?.image || "";
    const onboardingTitle = extras.onboardingTitle || menu?.name || "باستا برو";
    const onboardingTagline = extras.onboardingTagline || "صحة ولذة في كل وجبة، اطلب أطباقك المفضلة بنقرة واحدة.";
    
    return (
      <div dir="rtl" className="absolute inset-0 z-[200] flex flex-col bg-[#F5F5F3] overflow-y-auto text-center select-none justify-between px-6 py-12">
        {/* Upper floating leaves and hero image */}
        <div className="relative w-full h-[50%] flex items-center justify-center flex-shrink-0">
          <BasilLeaf className="absolute top-2 left-6 w-24 h-24 opacity-80 rotate-45 animate-bounce" style={{ animationDuration: '4s' }} />
          <BasilLeaf className="absolute top-10 right-2 w-16 h-16 opacity-60 -rotate-12" />
          
          <div className="absolute w-[280px] h-[280px] rounded-full bg-black/[0.03] blur-xl" />
          
          <div className="relative w-[285px] h-[285px] rounded-full border-8 border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] bg-white p-2 flex items-center justify-center z-10">
            {onboardingHeroImage ? (
              <img src={resolveAssetUrl(onboardingHeroImage)} alt="" className="w-full h-full object-cover rounded-full" />
            ) : (
              <div className="w-full h-full bg-[#FCFCFA] rounded-full flex items-center justify-center text-7xl">🍝</div>
            )}
          </div>
        </div>

        {/* Branding Info */}
        <div className="flex-1 flex flex-col justify-center items-center max-w-sm mx-auto my-6">
          {logoUrl && (
            <div className="w-16 h-16 rounded-[22px] overflow-hidden bg-white shadow-md border border-gray-100 flex items-center justify-center mb-4">
              <img src={resolveAssetUrl(logoUrl)} alt="" className="w-12 h-12 object-contain" />
            </div>
          )}

          <h1 className="text-3xl font-black text-gray-900 leading-tight mb-3">
            {onboardingTitle}
          </h1>
          
          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-[280px]">
            {onboardingTagline}
          </p>
        </div>

        {/* CTA Area */}
        <div className="w-full max-w-xs mx-auto flex-shrink-0">
          <button
            onClick={dismissOnboarding}
            className="w-full h-14 rounded-full font-black text-sm text-white shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: primaryColor, boxShadow: `0 8px 24px -6px ${primaryColor}aa` }}
          >
            <span>ابدأ الاستكشاف</span>
            <ChevronRightIcon className="w-4 h-4 rotate-180" strokeWidth={3} />
          </button>
          
          {/* Decorative Leaves at Bottom */}
          <div className="flex justify-between items-end mt-8 opacity-90 px-4">
            <BasilLeaf className="w-14 h-14 -rotate-45" />
            <div className="flex gap-1.5 mb-2">
              <div className="w-6 h-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
              <div className="w-1.5 h-1.5 rounded-full bg-gray-200" />
            </div>
            <BasilLeaf className="w-12 h-12 rotate-12" />
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // SUBPAGES NAVIGATION ROUTING
  // ─────────────────────────────────────────────
  // Routing is now handled inline inside the main viewport content tree below
  // to ensure the bottom bar remains fixed and persistent.

  const currentTab = activePage.startsWith("product:") ? "explore" : activePage;

  return (
    <div dir="rtl" className={`relative h-[100dvh] w-full max-w-md mx-auto border-x border-gray-200/10 shadow-[0_0_50px_rgba(0,0,0,0.15)] ${bgClass} font-sans overflow-hidden flex flex-col select-none touch-none`}>
      {/* Main Viewport Content Area */}
      <div className="flex-1 relative overflow-hidden bg-transparent">
        <AnimatePresence>
          {activePage === "explore" && (
            <motion.div
              key="explore"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col overflow-hidden"
            >
              {/* Decorative Leaves */}
              <BasilLeaf className="absolute top-20 right-[-24px] w-24 h-24 opacity-15 pointer-events-none rotate-45" />
              <BasilLeaf className="absolute bottom-[22%] left-[-20px] w-20 h-20 opacity-10 pointer-events-none -rotate-12" />

              {/* ── Order Status Toast ── */}
              <StatusToast toast={statusToast} dismiss={dismissToast} />

              {/* ── Dark Background Oval ── */}
              <div
                className="absolute z-0 pointer-events-none transition-colors duration-700"
                style={{
                  backgroundColor: curvedShapeColor,
                  width: '65%',
                  height: '90%',
                  left: '-28%',
                  top: '50%',
                  transform: 'translateY(-50%) rotate(-3deg)',
                  borderRadius: '50%',
                  boxShadow: '18px 0 55px rgba(0,0,0,0.07), inset -10px 0 30px rgba(0,0,0,0.12)',
                }}
              />

      {/* ── Header ── */}
      <header className="relative z-10 px-5 py-4 flex items-center justify-between flex-shrink-0">
        <button
          onClick={() => setShowCategoryPicker(true)}
          className="w-10 h-10 bg-white shadow-sm border border-gray-100 rounded-full flex items-center justify-center text-gray-900 active:scale-90 transition-transform"
        >
          <MenuIcon className="w-[18px] h-[18px]" />
        </button>

        <h1 className="text-base font-black tracking-tight text-gray-900 bg-white/50 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/30 shadow-sm">
          {menu?.name || "Delicious Pasta"}
        </h1>

        <div className="flex items-center gap-2">
          {/* Notifications Button */}
          <button
            onClick={() => navigateTo("notifications")}
            className="relative w-10 h-10 bg-white border border-gray-100 shadow-sm rounded-full flex items-center justify-center text-gray-900 active:scale-90 transition-transform"
          >
            <BellOutlineIcon className="w-[18px] h-[18px]" />
            {unreadNotifications && (
              <span
                className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full border border-white"
                style={{ backgroundColor: primaryColor }}
              />
            )}
          </button>

          {/* Profile Button */}
          <button
            onClick={() => navigateTo("profile")}
            className="w-10 h-10 bg-white border border-gray-100 shadow-sm rounded-full overflow-hidden flex items-center justify-center text-gray-900 active:scale-90 transition-transform"
          >
            {logoUrl ? (
              <img src={resolveAssetUrl(logoUrl)} alt="" className="w-full h-full object-contain" />
            ) : (
              <UserOutlineIcon className="w-[18px] h-[18px]" />
            )}
          </button>
        </div>
      </header>

      {!orderingEnabled ? (
        <div className="relative z-10 mx-5 mb-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs font-bold text-amber-800">
          المطعم مغلق حالياً — لا يمكن تقديم طلبات جديدة
        </div>
      ) : null}

      {/* ── Category bubble — left edge, inside dark oval area ── */}
      <div className="absolute left-0 z-20" style={{ top: '30%' }}>
        <button
          onClick={() => setShowCategoryPicker(true)}
          className="flex items-center gap-1.5 bg-white text-gray-900 font-black text-xs px-4 py-3 rounded-r-full shadow-lg border border-l-0 border-gray-100 active:scale-95 transition-transform"
        >
          <span>{currentCategoryName}</span>
          <ChevronRightIcon className="w-3.5 h-3.5 text-gray-400 rotate-180" />
        </button>
      </div>

      {/* ── ORBIT SHOWCASE AREA ── */}
      <main
        className="relative flex-1 flex items-center justify-center overflow-hidden"
        style={{ minHeight: 0 }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {orbitItems.length === 0 ? (
          <div className="text-center z-10 p-6 bg-white/80 backdrop-blur-md rounded-3xl border border-gray-100 max-w-xs mx-4">
            <p className="text-xs text-gray-500 font-bold mb-2">لا توجد أطباق متاحة حالياً</p>
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="text-xs font-bold text-emerald-600 underline mt-1">
                إلغاء البحث
              </button>
            )}
          </div>
        ) : (
          <>
            {/*
              Orbit slots — 5 visible positions.
              Slot 2 (offset 0) = active item, centered in the orbit area.
              Items drift left and up/down to create the orbital arc effect.
              All offsets are in px applied via Framer Motion `x` / `y`.
            */}
            {(() => {
              const shouldReduce = false; // useReducedMotion() not called in IIFE
              const BASE = 152; // base plate diameter in px

              // Slot positions — active item (offset 0) shifts RIGHT by +18px
              // to visually "pop" off the right edge of the dark oval.
              // Near/far items shift LEFT into the dark area.
              const slots = [
                { dy: -210, dx: -42, scale: 0.33, opacity: 0.16, blur: 5.0 }, // far top
                { dy: -112, dx: -22, scale: 0.60, opacity: 0.52, blur: 1.8 }, // near top
                { dy:    0, dx: +18, scale: 1.00, opacity: 1.00, blur: 0   }, // ACTIVE
                { dy:  112, dx: -22, scale: 0.60, opacity: 0.52, blur: 1.8 }, // near bottom
                { dy:  210, dx: -42, scale: 0.33, opacity: 0.16, blur: 5.0 }, // far bottom
              ];

              const ORBIT_TRANSITION = { duration: 0.65, ease: [0.16, 1, 0.3, 1] };
              const count = orbitItems.length;

              return slots.map((slot, slotIdx) => {
                const offset = slotIdx - 2;
                const itemIdx = (activeIndex + offset + count * 100) % count;
                const item = orbitItems[itemIdx];
                if (!item) return null;
                const isActive = offset === 0;

                return (
                  <motion.div
                    key={`slot-${slotIdx}-${item.id}`}
                    className="absolute cursor-pointer"
                    style={{
                      width: `${BASE}px`,
                      height: `${BASE}px`,
                      zIndex: isActive ? 30 : 20 - Math.abs(offset),
                    }}
                    animate={{
                      x: slot.dx,
                      y: slot.dy,
                      scale: slot.scale,
                      opacity: slot.opacity,
                      filter: `blur(${slot.blur}px)`,
                    }}
                    transition={ORBIT_TRANSITION}
                    whileTap={isActive ? { scale: 0.96 } : { scale: slot.scale * 1.05 }}
                    onClick={() => {
                      if (isActive) {
                        navigateTo(`product:${item.id}`);
                      } else {
                        setActiveIndex(itemIdx);
                      }
                    }}
                  >
                    {/* Plate shadow glow for active */}
                    {isActive && (
                      <div
                        className="absolute inset-0 rounded-full pointer-events-none"
                        style={{
                          boxShadow: `0 20px 60px -8px ${primaryColor}40, 0 8px 24px rgba(0,0,0,0.18)`,
                        }}
                      />
                    )}

                    {/* Plate image */}
                    <div className="w-full h-full rounded-full overflow-hidden bg-white border-[6px] border-white relative">
                      {item.image ? (
                        <img
                          src={resolveAssetUrl(item.image)}
                          alt={item.name}
                          className="w-full h-full object-cover pointer-events-none"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full bg-[#FAF9F5] flex items-center justify-center text-5xl">🍝</div>
                      )}
                    </div>

                    {/* Spinning dashed ring — active only */}
                    {isActive && (
                      <motion.div
                        className="absolute inset-[-10px] rounded-full border-[2px] border-dashed pointer-events-none"
                        style={{ borderColor: primaryColor }}
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
                      />
                    )}
                  </motion.div>
                );
              });
            })()}

            {/* Up / Down navigation arrows */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-30">
              <button
                onClick={rotatePrev}
                className="w-10 h-10 bg-white/92 backdrop-blur-sm border border-gray-100 rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform"
                aria-label="السابق"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m18 15-6-6-6 6"/>
                </svg>
              </button>
              <button
                onClick={rotateNext}
                className="w-10 h-10 bg-white/92 backdrop-blur-sm border border-gray-100 rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform"
                aria-label="التالي"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6"/>
                </svg>
              </button>
            </div>
          </>
        )}
      </main>

      {/* ── Active Product Info Panel ── */}
      <AnimatePresence mode="wait">
        {activeProduct && (
          <motion.div
            key={activeProduct.id}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 px-5 pb-4 text-right flex-shrink-0"
          >
            {/* Rating row */}
            <div className="flex items-center gap-1.5 mb-1.5 justify-end">
              <span className="text-xs font-black text-gray-700">{getItemMeta(activeProduct.id).rating}</span>
              <StarIcon className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-[10px] text-gray-400">({getItemMeta(activeProduct.id).reviews})</span>
            </div>

            {/* Product name */}
            <h2 className="text-[23px] font-black text-gray-900 mb-1.5 leading-tight line-clamp-1">
              {activeProduct.name}
            </h2>

            {/* Description */}
            <p className="text-[11px] text-gray-400 leading-relaxed mb-4 line-clamp-2">
              {activeProduct.description || 'استمتع بمذاق طبقنا الخاص المحضّر طازجاً بمكونات فاخرة وتوابل سرية.'}
            </p>

            {/* Price + Actions row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-400 font-bold mb-0.5">السعر</span>
                <ItemPriceDisplay
                  item={activeProduct}
                  settings={settings}
                  locale="ar"
                  priceClassName="text-xl font-black"
                  saleClassName="text-xl font-black"
                  compareClassName="text-sm text-gray-400 line-through"
                  showBadge={false}
                />
              </div>

              <div className="flex items-center gap-2">
                {/* Quick-add: only when no required option groups */}
                {orderingEnabled && !isBuilder && !(activeProduct.optionGroups ?? []).some(g => g.required || Number(g.min_select) > 0) && (
                  <motion.button
                    whileTap={{ scale: 0.93 }}
                    onClick={() => {
                      runtime?.addToCart?.(activeProduct.id, { optionIds: [], preferences: {} });
                    }}
                    className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg border-2 transition-all active:scale-90"
                    style={{ borderColor: primaryColor, backgroundColor: `${primaryColor}14` }}
                  >
                    <PlusIcon className="w-5 h-5" style={{ color: primaryColor }} />
                  </motion.button>
                )}

                {/* Details button */}
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={() => navigateTo(`product:${activeProduct.id}`)}
                  className="bg-gray-900 text-white font-black text-xs px-5 h-11 rounded-full shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <span>تفاصيل الطبق</span>
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
            </motion.div>
          )}

          {activePage.startsWith("product:") && (() => {
            const id = activePage.split(":")[1];
            const item = allItems.find(i => String(i.id) === id);
            if (!item) return null;
            return (
              <motion.div
                key={`product-${id}`}
                initial={{ opacity: 0, y: "30%" }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: "30%" }}
                transition={{ type: "spring", damping: 28, stiffness: 220 }}
                className="absolute inset-0 z-10"
              >
                <ProductDetailsPage
                  item={item}
                  runtime={runtime}
                  primaryColor={primaryColor}
                  settings={settings}
                  orderingEnabled={orderingEnabled}
                  onBack={navigateBack}
                  onAdded={navigateBack}
                  onNavigateToProduct={navigateToProduct}
                  isFavorite={favorites.includes(String(item.id))}
                  toggleFav={toggleFav}
                  allItems={allItems}
                />
              </motion.div>
            );
          })()}

          {activePage === "cart" && (
            <motion.div
              key="cart"
              initial={{ opacity: 0, y: "30%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "30%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute inset-0 z-10"
            >
              <CartPage
                runtime={runtime}
                settings={settings}
                primaryColor={primaryColor}
                onBack={navigateBack}
                isBuilder={isBuilder}
                orderingEnabled={orderingEnabled}
              />
            </motion.div>
          )}

          {activePage === "favorites" && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, x: "30%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "30%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute inset-0 z-10"
            >
              <FavoritesPage
                favorites={favorites}
                allItems={allItems}
                settings={settings}
                primaryColor={primaryColor}
                onBack={navigateBack}
                toggleFav={toggleFav}
                navigateTo={navigateTo}
              />
            </motion.div>
          )}

          {activePage === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: "30%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "30%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute inset-0 z-10"
            >
              <ProfilePage
                menu={menu}
                settings={settings}
                extras={extras}
                primaryColor={primaryColor}
                onBack={navigateBack}
                activeTab={activeTab}
                navTab={navTab}
                isBuilder={isBuilder}
              />
            </motion.div>
          )}

          {activePage === "notifications" && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, x: "30%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "30%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute inset-0 z-10"
            >
              <NotificationsPage
                dynamicNotifications={dynamicNotifications}
                unreadNotifications={unreadNotifications}
                onBack={navigateBack}
                primaryColor={primaryColor}
              />
            </motion.div>
          )}

          {activePage === "rating" && (
            <motion.div
              key="rating"
              initial={{ opacity: 0, x: "30%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "30%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute inset-0 z-10"
            >
              <RatingPage
                menu={menu}
                settings={settings}
                primaryColor={primaryColor}
                onBack={navigateBack}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Bottom Navigation Bar — reference style ── */}
      <div
        className="relative z-50 flex-shrink-0"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Bar background with premium top shadow */}
        <div
          className="absolute inset-0 bg-white"
          style={{ boxShadow: '0 -8px 32px rgba(0,0,0,0.07)' }}
        />

        <div className="relative w-full h-[68px] flex items-center justify-between px-7">
          {/* Home */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => navTab("explore")}
            className="flex flex-col items-center justify-center gap-0.5 w-11 h-11"
          >
            {currentTab === "explore" ? (
              <HomeSolidIcon className="w-6 h-6" style={{ color: primaryColor }} />
            ) : (
              <HomeOutlineIcon className="w-6 h-6 text-gray-300" />
            )}
            {currentTab === "explore" && (
              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: primaryColor }} />
            )}
          </motion.button>

          {/* Favorites */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => navigateTo("favorites")}
            className="flex flex-col items-center justify-center gap-0.5 w-11 h-11"
          >
            {currentTab === "favorites" ? (
              <HeartSolidIcon className="w-6 h-6" style={{ color: primaryColor }} />
            ) : (
              <HeartOutlineIcon className="w-6 h-6 text-gray-300" />
            )}
            {currentTab === "favorites" && (
              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: primaryColor }} />
            )}
          </motion.button>

          {/* Central Cart — elevated, larger, with layered shadow */}
          <motion.button
            whileTap={{ scale: 0.90 }}
            onClick={() => navigateTo("cart")}
            className="relative flex items-center justify-center rounded-full flex-shrink-0"
            style={{
              width: '58px',
              height: '58px',
              marginTop: '-22px',
              backgroundColor: primaryColor,
              boxShadow: `0 4px 6px rgba(0,0,0,0.06), 0 10px 28px -4px ${primaryColor}70`,
            }}
          >
            <CartSolidIcon className="w-6 h-6 text-white" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key="badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 rounded-full px-1.5 flex items-center justify-center text-[9px] font-black text-white bg-red-500 border-2 border-white shadow"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Rating */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => navigateTo("rating")}
            className="flex flex-col items-center justify-center gap-0.5 w-11 h-11"
          >
            {currentTab === "rating" ? (
              <StarIcon className="w-6 h-6" style={{ color: primaryColor }} />
            ) : (
              <StarOutlineIcon className="w-6 h-6 text-gray-300" />
            )}
            {currentTab === "rating" && (
              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: primaryColor }} />
            )}
          </motion.button>

          {/* Profile */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => navigateTo("profile")}
            className="flex flex-col items-center justify-center gap-0.5 w-11 h-11"
          >
            {currentTab === "profile" ? (
              <UserSolidIcon className="w-6 h-6" style={{ color: primaryColor }} />
            ) : (
              <UserOutlineIcon className="w-6 h-6 text-gray-300" />
            )}
            {currentTab === "profile" && (
              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: primaryColor }} />
            )}
          </motion.button>
        </div>
      </div>

      {/* ── Category Overlay Picker Drawer ── */}
      <AnimatePresence>
        {showCategoryPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[120] bg-black/40 backdrop-blur-sm flex items-end justify-center"
            onClick={() => setShowCategoryPicker(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-[36px] w-full max-w-md p-6 pb-10 text-right shadow-2xl"
            >
              <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-6" />
              
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-black text-gray-900">تصفح القائمة</h3>
                <button
                  onClick={() => setShowCategoryPicker(false)}
                  className="text-xs font-bold text-gray-400 hover:text-gray-900 bg-gray-50 px-3 py-1.5 rounded-full"
                >
                  إغلاق
                </button>
              </div>

              {/* Dynamic search inside Category picker */}
              <div className="mb-6 relative">
                <SearchIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن طبق محدد..."
                  className="w-full bg-gray-50 border border-gray-100 rounded-full pr-11 pl-4 py-3 text-xs outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
                {activeCategories.map((c) => {
                  const isSelected = selectedCategoryId === String(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setSelectedCategoryId(String(c.id));
                        setShowCategoryPicker(false);
                      }}
                      className={`w-full text-right p-4 rounded-2xl font-black text-xs transition-all flex items-center justify-between ${
                        isSelected
                          ? "bg-emerald-500/10 text-emerald-800"
                          : "bg-gray-50 hover:bg-gray-100 text-gray-800"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {c.image ? (
                          <img src={resolveAssetUrl(c.image)} alt="" className="w-6 h-6 object-contain" />
                        ) : (
                          <span className="text-lg">{c.emoji || "🍽️"}</span>
                        )}
                        <span>{c.name}</span>
                      </span>
                      {isSelected && (
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
