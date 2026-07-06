"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import ItemPriceDisplay from "../_shared/parts/ItemPriceDisplay";
import { useOrderTracker } from "../../components/menu/useOrderTracker";
import { useGuestOrderNotifications } from "../../components/menu/useGuestOrderNotifications";
import SmartBanner from "../_shared/parts/SmartBanner";
import { resolveHudooTheme, useThemePreference } from "./theme.js";
import { resolveThemeColors } from "../../lib/menuSettings";
import { resolveBodyFont, resolveDisplayFontStyle, VALID_DISPLAY_FONTS } from "./typography.js";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { computeUnitPrice, formatOptionPriceDisplay, shouldShowOptionPrice } from "../../lib/menu/optionPricing.js";

// ── ICONS ──
const HeartOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const HeartSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const PlusIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>;
const MinusIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>;
const ArrowLeftIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>;
const MapPinIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const ClockIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const TrashIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const PhoneIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
const InstagramIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>;
const BellOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;
const ShoppingBagIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const SunIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>;
const MoonIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>;
const ChevronRightIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>;

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function normalizeOptionId(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatOperatingHoursSummary(operatingHours, t) {
  if (!Array.isArray(operatingHours) || !operatingHours.length) return "";
  const today = DAY_NAMES[new Date().getDay()];
  const row = operatingHours.find((entry) => String(entry?.day || "").toLowerCase() === today);
  if (!row) return "";
  if (row.closed) return t("menu.closed.today");
  const open = String(row.open || "").trim();
  const close = String(row.close || "").trim();
  if (!open || !close) return "";
  return `${open} — ${close}`;
}

function resolveHudooExtras(extras, menu, settings, t) {
  const bag = extras && typeof extras === "object" ? extras : {};
  const root = settings && typeof settings === "object" ? settings : {};
  const nested = root.extras && typeof root.extras === "object" ? root.extras : {};
  return {
    ...bag,
    appearanceMode: bag.appearanceMode === "dark" ? "dark" : "light",
    displayFont: VALID_DISPLAY_FONTS.includes(bag.displayFont) ? bag.displayFont : "sans",
    onboardingTitle: String(bag.onboardingTitle || menu?.name || "").trim(),
    onboardingTagline: String(bag.onboardingTagline || bag.heroTagline || "").trim(),
    onboardingHeroImage: String(bag.onboardingHeroImage || "").trim(),
    restaurantLocation: String(bag.restaurantLocation || bag.heroLocation || nested.heroLocation || "").trim(),
    locationUrl: String(bag.locationUrl || root.googleMapLink || "").trim(),
    contactPhone: String(bag.contactPhone || menu?.phone || menu?.whatsapp || root.phone || root.whatsapp || "").trim(),
    instagramUrl: String(bag.instagramUrl || root.instagram || "").trim(),
    aboutStory: String(bag.aboutStory || root.description || "").trim(),
    openingHours: String(bag.openingHours || formatOperatingHoursSummary(root.operating_hours, t) || "").trim(),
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

function useFavorites(menuId, isBuilder) {
  const [favorites, setFavorites] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return [];
    try { return JSON.parse(window.localStorage.getItem(`safrah:fav:${menuId}`) || "[]"); } catch { return []; }
  });
  const toggleFav = useCallback((itemId, e) => {
    e?.stopPropagation();
    if (isBuilder) return;
    setFavorites((prev) => {
      const s = String(itemId);
      const next = prev.includes(s) ? prev.filter((i) => i !== s) : [...prev, s];
      try { window.localStorage.setItem(`safrah:fav:${menuId}`, JSON.stringify(next)); } catch { /* ignore */ }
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
    if (!isBuilder && menuId) {
      try { window.localStorage.setItem(`safrah:onboard:${menuId}`, "1"); } catch { /* ignore */ }
    }
  }, [menuId, isBuilder]);
  return { show, dismiss };
}

function ThemeToggleButton({ theme, onToggle }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex h-10 w-10 items-center justify-center rounded-xl active:scale-90 transition-transform"
      style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.cardBorder}`, color: theme.text }}
      aria-label={theme.mode === "dark" ? t("menu.theme.light") : t("menu.theme.dark")}
    >
      {theme.mode === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  );
}

function HudooHeader({ theme, logoUrl, menuName, unreadNotifications, onLogo, onFavorites, onNotifications, displayFontStyle }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between px-5 pt-4 pb-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onLogo}
          className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl active:scale-95"
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.cardBorder}` }}
          aria-label={t("menu.nav.profile")}
        >
          {logoUrl ? (
            <img src={resolveAssetUrl(logoUrl)} alt="" className="h-full w-full object-contain p-1" />
          ) : (
            <span className="text-lg font-black" style={{ color: theme.secondary, ...displayFontStyle }}>
              {(menuName || "?").charAt(0)}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onFavorites}
          className="flex h-10 w-10 items-center justify-center rounded-xl active:scale-95"
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.cardBorder}`, color: theme.text }}
          aria-label={t("menu.favorites.title")}
        >
          <HeartOutlineIcon className="h-5 w-5" />
        </button>
      </div>
      <button
        type="button"
        onClick={onNotifications}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl active:scale-95"
        style={{ backgroundColor: theme.surface, border: `1px solid ${theme.cardBorder}`, color: theme.text }}
        aria-label={t("menu.nav.notifications")}
      >
        <BellOutlineIcon className="h-5 w-5" />
        {unreadNotifications ? (
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full" style={{ backgroundColor: theme.badgeBg }} />
        ) : null}
      </button>
    </div>
  );
}

function SubPageHeader({ title, onBack, theme }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-3 px-5 pt-4 pb-3">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-xl active:scale-95"
        style={{ backgroundColor: theme.surface, border: `1px solid ${theme.cardBorder}`, color: theme.text }}
        aria-label={t("menu.nav.back")}
      >
        <ArrowLeftIcon className="h-5 w-5 rotate-180" />
      </button>
      <h2 className="text-xl font-black" style={{ color: theme.text }}>{title}</h2>
    </div>
  );
}

function HudooProductCard({ item, theme, onPress, isFav, onToggleFav, settings, orderingEnabled }) {
  const { locale } = useI18n();
  const unavailable = !isItemAvailable(item);
  return (
    <div
      className={`cursor-pointer active:scale-[0.98] transition-transform${unavailable ? " opacity-75" : ""}`}
      onClick={onPress}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") onPress(); }}
    >
      <div
        className="relative mb-3 flex aspect-square items-center justify-center overflow-hidden rounded-2xl"
        style={{ backgroundColor: theme.productImageBg }}
      >
        {item.image ? (
          <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-[70%] w-[70%] object-contain drop-shadow-md" />
        ) : (
          <span className="text-4xl">🍽️</span>
        )}
        <button
          type="button"
          onClick={(e) => onToggleFav(item.id, e)}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full active:scale-90"
          style={{ backgroundColor: "rgba(255,255,255,0.85)" }}
        >
          {isFav ? <HeartSolidIcon className="h-4 w-4 text-red-400" /> : <HeartOutlineIcon className="h-4 w-4" style={{ color: theme.textMuted }} />}
        </button>
        {unavailable ? (
          <span className="absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[9px] font-bold text-white" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
            —
          </span>
        ) : null}
      </div>
      <h4 className="mb-0.5 text-sm font-black leading-snug line-clamp-1" style={{ color: theme.text }}>{item.name}</h4>
      {item.description ? (
        <p className="mb-1 text-[11px] leading-snug line-clamp-1" style={{ color: theme.textMuted }}>{item.description}</p>
      ) : null}
      <ItemPriceDisplay
        item={item}
        settings={settings}
        locale={locale}
        priceClassName="text-sm font-black"
        saleClassName="text-sm font-black"
        compareClassName="text-[10px] line-through opacity-60"
        showBadge={false}
      />
    </div>
  );
}

function HudooProductGrid({ items, theme, favorites, toggleFav, settings, onItemPress }) {
  if (!items.length) return null;
  return (
    <div className="grid grid-cols-2 gap-4">
      {items.map((item) => (
        <HudooProductCard
          key={item.id}
          item={item}
          theme={theme}
          settings={settings}
          orderingEnabled
          isFav={favorites.includes(String(item.id))}
          onToggleFav={toggleFav}
          onPress={() => onItemPress(item)}
        />
      ))}
    </div>
  );
}

function CartItemCard({ line, updateQty, remove, theme, settings }) {
  const { locale } = useI18n();
  const item = line.item;
  if (!item) return null;
  const unitPrice = Number(line.unitPrice || 0);
  const total = unitPrice * line.quantity;
  return (
    <div className="relative mb-4 flex items-center gap-3 rounded-2xl p-3" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: theme.productImageBg }}>
        {item.image
          ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
          : <div className="flex h-full w-full items-center justify-center text-3xl">🍽️</div>}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="mb-2 truncate text-sm font-bold" style={{ color: theme.text }}>{item.name}</h4>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-full px-2 py-1" style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}` }}>
            <button type="button" onClick={() => updateQty(line.id, line.quantity - 1)} className="flex h-6 w-6 items-center justify-center" style={{ color: theme.textMuted }}>
              <MinusIcon className="h-3 w-3" />
            </button>
            <span className="min-w-[1rem] text-center text-xs font-bold" style={{ color: theme.text }}>{line.quantity}</span>
            <button type="button" onClick={() => updateQty(line.id, line.quantity + 1)} className="flex h-6 w-6 items-center justify-center" style={{ color: theme.textMuted }}>
              <PlusIcon className="h-3 w-3" />
            </button>
          </div>
          <span className="text-sm font-black" style={{ color: theme.accent }}>{formatPrice(total, settings, locale)}</span>
        </div>
      </div>
      <button type="button" onClick={() => remove(line.id)} className="absolute -left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white shadow-lg active:scale-90" style={{ backgroundColor: theme.secondary }}>
        <TrashIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function HudooProductSheet({ item, runtime, theme, onBack, onAdded, isFavorite, toggleFav, settings, orderingEnabled }) {
  const { t, dir, locale } = useI18n();
  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : (Array.isArray(item?.option_groups) ? item.option_groups : []);
  const optionOnlyGroups = optionGroups.filter((g) => (g.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter((g) => (g.kind ?? "option") === "preference");

  const [selectedMap, setSelectedMap] = useState(() => {
    const m = new Map();
    for (const g of optionGroups) {
      const min = Math.max(0, Number(g.min_select ?? 0), g.required ? 1 : 0);
      if ((g.kind ?? "option") === "option" && min > 0) {
        m.set(String(g.id), (g.options ?? []).slice(0, min).map((o) => Number(o.id)));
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
        p[key] = inputType === "text" ? "" : min > 0 ? (g.options ?? []).slice(0, min).map((o) => String(o.value ?? o.id)) : [];
      }
    }
    return p;
  });

  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const selectedOptionIds = useMemo(() => { const ids = []; for (const a of selectedMap.values()) ids.push(...a); return [...new Set(ids)]; }, [selectedMap]);
  const selectedOptions = useMemo(() => runtime?.resolveSelectedOptions?.(item, selectedOptionIds) ?? [], [item, runtime, selectedOptionIds]);
  const itemPrice = Number(item?.price || 0);
  const totalPrice = computeUnitPrice({
    basePrice: itemPrice,
    optionGroups: item?.optionGroups,
    selectedOptions,
  }) * qty;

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
      const cur = new Set(next.get(gid) ?? []);
      const id = normalizeOptionId(optionId);
      if (checked) {
        if (!multi) cur.clear();
        cur.add(id);
        if (multi && cur.size > max) {
          const a = [...cur];
          cur.clear();
          a.slice(a.length - max).forEach((k) => cur.add(k));
        }
      } else cur.delete(id);
      next.set(gid, [...cur]);
      return next;
    });
  }

  function prefKey(g) { return String(g.preference_key ?? "").trim() || String(g.id); }
  function setTextPref(g, v) { setPreferencesMap((p) => ({ ...p, [prefKey(g)]: v })); }
  function togglePrefOption(g, option) {
    const key = prefKey(g);
    const max = Math.max(1, Number(g.max_select ?? 1));
    const multi = (g.preference_input_type ?? "single") === "multi" || max > 1;
    const val = String(option.value ?? option.id);
    setPreferencesMap((prev) => {
      const cur = Array.isArray(prev[key]) ? [...prev[key]] : [];
      const exists = cur.includes(val);
      const next = exists ? cur.filter((v) => v !== val) : multi ? [...cur, val].slice(-max) : [val];
      return { ...prev, [key]: next };
    });
  }

  async function handleAdd() {
    if (!item || adding || !selectionValid || !orderingEnabled || !isItemAvailable(item)) return;
    setAdding(true);
    for (let i = 0; i < qty; i++) {
      runtime?.addToCart?.(item.id, { optionIds: selectedOptionIds, preferences: preferencesMap });
    }
    setTimeout(() => { setAdding(false); onAdded?.(); }, 350);
  }

  if (!item) return null;

  const detailSummary = String(item.description || item.contents || "").trim();
  const bottomInset = "max(1rem, env(safe-area-inset-bottom, 0px))";

  return (
    <div dir={dir} className="flex h-full min-h-0 flex-col overflow-hidden" style={{ backgroundColor: theme.heroBg }}>
      <div className="relative flex-shrink-0" style={{ minHeight: "42%" }}>
        <div className="absolute top-3 inset-x-4 z-10 flex items-center justify-between">
          <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center rounded-full active:scale-90" style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "#fff" }}>
            <ArrowLeftIcon className="h-5 w-5 rotate-180" />
          </button>
          <button type="button" onClick={(e) => toggleFav(item.id, e)} className="flex h-9 w-9 items-center justify-center rounded-full active:scale-90" style={{ backgroundColor: "rgba(255,255,255,0.2)" }}>
            {isFavorite ? <HeartSolidIcon className="h-4 w-4 text-red-400" /> : <HeartOutlineIcon className="h-4 w-4 text-white/90" />}
          </button>
        </div>
        <div className="flex h-full min-h-[220px] items-center justify-center px-8 pt-14 pb-6">
          {item.image ? (
            <img src={resolveAssetUrl(item.image)} alt={item.name} className="max-h-[200px] max-w-[80%] object-contain drop-shadow-2xl" />
          ) : (
            <span className="text-7xl drop-shadow-lg">🍽️</span>
          )}
        </div>
      </div>

      <div
        className="relative z-10 flex min-h-0 flex-1 flex-col rounded-t-[2rem] -mt-4"
        style={{ backgroundColor: theme.surface, boxShadow: theme.sheetShadow }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto menu-scroll px-5 pt-6" style={{ paddingBottom: `calc(5.5rem + ${bottomInset})` }}>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-black leading-snug" style={{ color: theme.text }}>{item.name}</h1>
              {detailSummary ? (
                <p className="mt-1 text-sm leading-relaxed" style={{ color: theme.textMuted }}>{detailSummary}</p>
              ) : null}
            </div>
            <ItemPriceDisplay
              item={item}
              settings={settings}
              locale={locale}
              priceClassName="text-lg font-black whitespace-nowrap"
              saleClassName="text-lg font-black"
              compareClassName="text-xs line-through opacity-70"
            />
          </div>

          {optionOnlyGroups.map((group) => {
            const picked = new Set(selectedMap.get(String(group.id)) ?? []);
            const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
            return (
              <section key={group.id} className="mb-5">
                <h3 className="mb-3 text-sm font-black" style={{ color: theme.text }}>{group.name}</h3>
                <div className="flex flex-wrap gap-2.5">
                  {(group.options ?? []).map((option) => {
                    const id = normalizeOptionId(option.id);
                    const checked = picked.has(id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => pick(group, id, !checked)}
                        className="flex min-w-[3rem] flex-col items-center justify-center rounded-xl px-4 py-3 text-sm font-bold transition-all active:scale-95"
                        style={{
                          backgroundColor: checked ? theme.chipActiveBg : theme.surface,
                          color: checked ? theme.chipActiveText : theme.textMuted,
                          border: `1.5px solid ${checked ? theme.chipActiveBg : theme.cardBorder}`,
                        }}
                      >
                        <span>{option.name}</span>
                        {shouldShowOptionPrice({ option, group }) ? (
                          <span className="mt-0.5 text-[10px] opacity-80">
                            {formatOptionPriceDisplay({
                              option,
                              group,
                              formatFn: (amount) => formatPrice(amount, settings, locale),
                            })}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                {min > 0 && !selectionValid ? (
                  <p className="mt-2 text-xs font-bold" style={{ color: theme.errorText }}>{t("menu.option.selectRequired")}</p>
                ) : null}
              </section>
            );
          })}

          {preferenceGroups.map((group) => {
            const key = prefKey(group);
            const inputType = group.preference_input_type ?? "single";
            return (
              <section key={group.id} className="mb-5">
                <h3 className="mb-3 text-sm font-black" style={{ color: theme.text }}>{group.name}</h3>
                {inputType === "text" ? (
                  <textarea
                    value={String(preferencesMap[key] ?? "")}
                    onChange={(e) => setTextPref(group, e.target.value)}
                    placeholder={t("menu.option.notesPlaceholder")}
                    className="w-full resize-none rounded-2xl p-4 text-sm outline-none text-right"
                    style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text }}
                    rows={3}
                  />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {(group.options ?? []).map((option) => {
                      const val = String(option.value ?? option.id);
                      const checked = (Array.isArray(preferencesMap[key]) ? preferencesMap[key] : []).includes(val);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => togglePrefOption(group, option)}
                          className="rounded-xl px-4 py-2.5 text-sm font-semibold active:scale-95"
                          style={{
                            backgroundColor: checked ? theme.chipActiveBg : theme.chipBg,
                            color: checked ? theme.chipActiveText : theme.chipText,
                            border: `1px solid ${checked ? theme.chipActiveBg : theme.inputBorder}`,
                          }}
                        >
                          {option.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div
          className="absolute inset-x-0 bottom-0 border-t px-5 pt-3"
          style={{ backgroundColor: theme.surface, borderColor: theme.cardBorder, paddingBottom: bottomInset }}
        >
          {!orderingEnabled ? (
            <div className="mb-2 text-center text-xs font-bold" style={{ color: theme.closedBannerText }}>{t("menu.closed.ordersOff")}</div>
          ) : null}
          <button
            type="button"
            disabled={adding || !selectionValid || !orderingEnabled || !isItemAvailable(item)}
            onClick={handleAdd}
            className="flex h-14 w-full items-center justify-center rounded-2xl text-base font-bold transition-all active:scale-[0.98] disabled:opacity-50"
            style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
          >
            {!isItemAvailable(item) ? t("menu.cart.unavailable") : adding ? t("menu.cart.adding") : orderingEnabled ? t("menu.cart.addToCart") : t("menu.cart.ordersPaused")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HudooTemplate({ menu, categories, settings, runtime, builder }) {
  const { t, dir, locale } = useI18n();
  const { primary: primaryColor, secondary } = useMemo(() => resolveThemeColors(settings), [settings]);
  const extras = useMemo(() => resolveHudooExtras(settings?.extras ?? {}, menu, settings, t), [settings, menu, t]);
  const logoUrl = settings?.logo || menu?.settings?.logo;
  const coverUrl = settings?.cover || menu?.settings?.cover;
  const isBuilder = !!builder?.enabled;
  const orderingEnabled = isBuilder || Boolean(runtime?.orderingEnabled);
  const cartCount = Number(runtime?.cartCount || 0);
  const displayFontStyle = useMemo(() => resolveDisplayFontStyle(extras.displayFont), [extras.displayFont]);
  const bodyFontFamily = useMemo(() => resolveBodyFont(settings?.fontFamily), [settings?.fontFamily]);
  const shellClass = isBuilder
    ? "relative mx-auto flex h-[720px] max-h-[720px] min-h-[720px] w-full max-w-md flex-col overflow-hidden text-right"
    : "relative mx-auto flex h-[100dvh] max-h-[100dvh] min-h-[100dvh] w-full max-w-md flex-col overflow-hidden text-right";

  const defaultMode = extras.appearanceMode === "dark" ? "dark" : "light";
  const { mode, toggle: toggleTheme } = useThemePreference(defaultMode, menu?.id, isBuilder);
  const theme = useMemo(() => resolveHudooTheme(mode, primaryColor, secondary), [mode, primaryColor, secondary]);

  const [screen, setScreen] = useState("products");
  const [selectedCategoryId, setSelectedCategoryId] = useState(() => (categories?.[0] ? String(categories[0].id) : "all"));

  const { favorites, toggleFav } = useFavorites(menu?.id, isBuilder);
  const { show: showOnboarding, dismiss: dismissOnboarding } = useOnboarding(menu?.id, isBuilder);

  const allItems = useMemo(
    () => (categories || []).flatMap((category) => (category.items || []).map((item) => normalizeMenuItem(item, category))),
    [categories],
  );

  const filteredItems = useMemo(() => {
    if (selectedCategoryId === "all") return allItems;
    return allItems.filter((i) => String(i.categoryId) === selectedCategoryId);
  }, [allItems, selectedCategoryId]);

  const tracker = useOrderTracker({
    menuId: menu?.id,
    orderId: runtime?.lastOrderId,
    initialStatus: runtime?.lastOrderStatus,
    setOrderStatus: runtime?.setLastOrderStatus,
    sheetOpen: true,
  });

  const { dynamicNotifications, unreadNotifications, markNotificationsRead } = useGuestOrderNotifications({
    menuId: menu?.id,
    tracker,
    lastOrderId: runtime?.lastOrderId,
    lastOrderPlacedAt: runtime?.lastOrderPlacedAt,
    isBuilder,
  });

  useEffect(() => {
    if (screen === "notifications") markNotificationsRead();
  }, [screen, markNotificationsRead]);

  const goProducts = useCallback(() => {
    setScreen("products");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openItem = useCallback((item) => {
    setScreen(`product:${item.id}`);
  }, []);

  const productItem = useMemo(() => {
    if (!screen.startsWith("product:")) return null;
    const id = screen.split(":")[1];
    return allItems.find((i) => String(i.id) === id) || null;
  }, [screen, allItems]);

  const fabBottom = isBuilder ? "1rem" : "max(1.25rem, env(safe-area-inset-bottom, 0px))";

  // ── Onboarding ──
  if (showOnboarding) {
    const heroImage = extras.onboardingHeroImage || coverUrl;
    return (
      <div
        dir={dir}
        className={shellClass}
        style={{ background: theme.onboardingBg, color: theme.textOnDark, fontFamily: bodyFontFamily }}
      >
        <div className="relative flex h-full flex-col overflow-hidden">
          <div className="flex items-start justify-between p-6 pt-8">
            {logoUrl ? (
              <img src={resolveAssetUrl(logoUrl)} alt="" className="h-10 object-contain" />
            ) : (
              <span className="text-2xl font-black text-white" style={displayFontStyle}>{menu?.name || ""}</span>
            )}
          </div>

          <div className="relative flex flex-1 items-center justify-center px-6">
            {heroImage ? (
              <img src={resolveAssetUrl(heroImage)} alt="" className="max-h-[55%] max-w-full object-contain drop-shadow-2xl" />
            ) : (
              <div className="flex flex-col items-center gap-3 opacity-90">
                <span className="text-8xl">☕</span>
              </div>
            )}
          </div>

          <div className="px-6 pb-10">
            <h1 className="mb-2 text-3xl font-black leading-tight text-white">
              {extras.onboardingTitle || menu?.name || t("menu.onboarding.titleFallback")}
            </h1>
            <p className="mb-8 max-w-sm text-sm leading-relaxed text-white/80">
              {extras.onboardingTagline || t("menu.onboarding.tagline")}
            </p>
            <button
              type="button"
              onClick={dismissOnboarding}
              className="inline-flex h-14 items-center gap-2 rounded-2xl px-6 text-base font-bold active:scale-95"
              style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
            >
              {t("menu.onboarding.startOrder")}
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Product detail ──
  if (productItem) {
    return (
      <div
        dir={dir}
        className={shellClass}
        style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: bodyFontFamily, "--menu-scroll-thumb": theme.textMuted }}
      >
        <HudooProductSheet
          item={productItem}
          runtime={runtime}
          theme={theme}
          settings={settings}
          orderingEnabled={orderingEnabled}
          onBack={goProducts}
          onAdded={goProducts}
          isFavorite={favorites.includes(String(productItem.id))}
          toggleFav={toggleFav}
        />
      </div>
    );
  }

  function renderProductsPage() {
    return (
      <div className="flex flex-col" style={{ backgroundColor: theme.bg, paddingBottom: "5.5rem" }}>
        <HudooHeader
          theme={theme}
          logoUrl={logoUrl}
          menuName={menu?.name}
          unreadNotifications={unreadNotifications}
          displayFontStyle={displayFontStyle}
          onLogo={() => setScreen("profile")}
          onFavorites={() => setScreen("favorites")}
          onNotifications={() => setScreen("notifications")}
        />

        <div className="px-5 pb-2">
          <h1 className="text-2xl font-black" style={{ color: theme.text }}>{t("menu.products.title")}</h1>
        </div>

        {!orderingEnabled ? (
          <div className="mx-5 mb-3 rounded-2xl px-4 py-3 text-center text-sm font-bold" style={{ backgroundColor: theme.closedBannerBg, color: theme.closedBannerText, border: `1px solid ${theme.closedBannerBorder}` }}>
            {t("menu.closed.banner")}
          </div>
        ) : null}

        {categories?.length > 0 ? (
          <div className="mb-4 overflow-x-auto px-5 pb-1 no-scrollbar">
            <div className="flex gap-5 border-b" style={{ borderColor: theme.divider }}>
              {categories.map((c) => {
                const active = selectedCategoryId === String(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(String(c.id))}
                    className="flex-shrink-0 pb-3 text-sm font-bold transition-colors active:scale-95"
                    style={{
                      color: active ? theme.text : theme.tabInactive,
                      borderBottom: active ? `2px solid ${theme.tabUnderline}` : "2px solid transparent",
                      marginBottom: "-1px",
                    }}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="mx-5 mb-4 overflow-hidden rounded-2xl" style={{ border: `1px solid ${theme.cardBorder}` }}>
          <SmartBanner variant="bistro" settings={settings} flatItems={allItems} locale={locale} primaryColor={primaryColor} onNavigate={(page) => setScreen(page)} />
        </div>

        <div className="px-5 pb-6">
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center text-sm font-semibold" style={{ color: theme.textMuted }}>{t("menu.search.noResults")}</div>
          ) : (
            <HudooProductGrid
              items={filteredItems}
              theme={theme}
              favorites={favorites}
              toggleFav={toggleFav}
              settings={settings}
              onItemPress={openItem}
            />
          )}
        </div>
      </div>
    );
  }

  function renderFavoritesPage() {
    const favItems = allItems.filter((i) => favorites.includes(String(i.id)));
    return (
      <div className="flex flex-col pb-6" style={{ backgroundColor: theme.bg }}>
        <SubPageHeader title={t("menu.favorites.title")} onBack={goProducts} theme={theme} />
        <div className="px-5 pt-2">
          {favItems.length === 0 ? (
            <div className="mt-16 flex flex-col items-center text-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full" style={{ backgroundColor: theme.emptyBg }}>
                <HeartOutlineIcon className="h-10 w-10" style={{ color: theme.inactiveIcon }} />
              </div>
              <h3 className="mb-2 text-lg font-black" style={{ color: theme.text }}>{t("menu.favorites.empty")}</h3>
              <p className="mb-8 max-w-[240px] text-sm" style={{ color: theme.textMuted }}>{t("menu.favorites.emptyHint")}</p>
              <button type="button" onClick={goProducts} className="rounded-2xl px-8 py-3.5 font-bold active:scale-95" style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}>
                {t("menu.favorites.discoverMenu")}
              </button>
            </div>
          ) : (
            <HudooProductGrid items={favItems} theme={theme} favorites={favorites} toggleFav={toggleFav} settings={settings} onItemPress={openItem} />
          )}
        </div>
      </div>
    );
  }

  function renderNotificationsPage() {
    return (
      <div className="flex flex-col pb-6" style={{ backgroundColor: theme.bg }}>
        <SubPageHeader title={t("menu.nav.notifications")} onBack={goProducts} theme={theme} />
        <div className="px-5 pt-2">
          {dynamicNotifications.length === 0 ? (
            <div className="mt-16 flex flex-col items-center text-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full" style={{ backgroundColor: theme.emptyBg }}>
                <BellOutlineIcon className="h-10 w-10" style={{ color: theme.inactiveIcon }} />
              </div>
              <h3 className="mb-2 text-lg font-black" style={{ color: theme.text }}>{t("menu.notifications.empty")}</h3>
              <p className="max-w-[240px] text-sm" style={{ color: theme.textMuted }}>{t("menu.notifications.emptyHint")}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {dynamicNotifications.map((n, i) => (
                <div key={n.id} className="flex items-start gap-4 rounded-2xl p-4" style={{ backgroundColor: i === 0 ? theme.card : theme.surface, border: `1px solid ${theme.cardBorder}` }}>
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-2xl" style={{ backgroundColor: theme.emptyBg }}>{n.emoji}</div>
                  <div className="flex-1">
                    <div className="mb-1 flex items-center justify-between">
                      <h4 className="text-sm font-bold" style={{ color: theme.text }}>{n.title}</h4>
                      <span className="text-[10px]" style={{ color: theme.textSubtle }}>{n.time}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: theme.textMuted }}>{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  function renderProfilePage() {
    const profileCover = coverUrl || "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80";
    return (
      <div className="flex flex-col pb-6" style={{ backgroundColor: theme.bg }}>
        <SubPageHeader title={t("menu.nav.profile")} onBack={goProducts} theme={theme} />
        <div className="relative mx-5 mb-4 h-36 overflow-hidden rounded-2xl">
          <div className="absolute inset-0 bg-cover bg-center opacity-50" style={{ backgroundImage: `url('${resolveAssetUrl(profileCover)}')` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${theme.bg}, transparent)` }} />
          <div className="absolute top-3 left-3">
            {!isBuilder ? <ThemeToggleButton theme={theme} onToggle={toggleTheme} /> : null}
          </div>
        </div>
        <div className="px-5">
          <div className="mb-6 flex flex-col items-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 shadow-lg" style={{ borderColor: theme.bg, backgroundColor: theme.card }}>
              {logoUrl ? <img src={resolveAssetUrl(logoUrl)} alt="" className="h-full w-full object-contain" /> : <span className="text-3xl">🍽️</span>}
            </div>
            <h2 className="text-xl font-black text-center" style={{ color: theme.text, ...displayFontStyle }}>{menu?.name || t("menu.restaurant.defaultName")}</h2>
            {extras.restaurantLocation ? <p className="mt-1 text-sm" style={{ color: theme.textMuted }}>{extras.restaurantLocation}</p> : null}
          </div>

          <div className="mb-6 space-y-4 rounded-2xl p-5" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: theme.emptyBg }}>
                <ClockIcon className="h-5 w-5" style={{ color: theme.textMuted }} />
              </div>
              <div>
                <p className="mb-0.5 text-xs font-bold" style={{ color: theme.textSubtle }}>{t("menu.restaurant.hoursLabel")}</p>
                <p className="text-sm font-semibold" style={{ color: theme.text }}>{extras.openingHours || t("menu.restaurant.hoursUnknown")}</p>
              </div>
            </div>
            <div className="h-px w-full" style={{ backgroundColor: theme.divider }} />
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: theme.emptyBg }}>
                <PhoneIcon className="h-5 w-5" style={{ color: theme.textMuted }} />
              </div>
              <div>
                <p className="mb-0.5 text-xs font-bold" style={{ color: theme.textSubtle }}>{t("menu.restaurant.phoneLabel")}</p>
                <p className="text-sm font-semibold" style={{ color: theme.text }}>{extras.contactPhone || "—"}</p>
              </div>
            </div>
            {extras.instagramUrl ? (
              <>
                <div className="h-px w-full" style={{ backgroundColor: theme.divider }} />
                <a href={extras.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500">
                    <InstagramIcon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="mb-0.5 text-xs font-bold" style={{ color: theme.textSubtle }}>{t("menu.restaurant.instagramLabel")}</p>
                    <p className="text-sm font-semibold" style={{ color: theme.text }}>{t("menu.restaurant.followUs")}</p>
                  </div>
                </a>
              </>
            ) : null}
          </div>

          {(extras.restaurantLocation || extras.locationUrl) ? (
            <a
              href={extras.locationUrl || `https://maps.google.com/?q=${encodeURIComponent(extras.restaurantLocation || "")}`}
              target="_blank"
              rel="noreferrer"
              className="mb-6 block rounded-2xl p-4 active:scale-[0.98]"
              style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}
            >
              <div className="flex h-24 items-center justify-center rounded-xl" style={{ backgroundColor: theme.emptyBg }}>
                <MapPinIcon className="h-8 w-8" style={{ color: theme.accent }} />
              </div>
              <p className="mt-3 text-center text-sm font-bold line-clamp-1" style={{ color: theme.text }}>{extras.restaurantLocation || t("menu.restaurant.location")}</p>
            </a>
          ) : null}

          {extras.aboutStory ? (
            <div className="rounded-2xl p-5" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
              <h3 className="mb-3 font-black" style={{ color: theme.text }}>{t("menu.restaurant.ourStory")}</h3>
              <p className="text-sm leading-relaxed text-justify" style={{ color: theme.textMuted }}>{extras.aboutStory}</p>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  function renderCartPage() {
    const lines = runtime?.cartLines || [];
    const subtotal = runtime?.cartTotal || 0;
    return (
      <div className="flex flex-col pb-6" style={{ backgroundColor: theme.bg }}>
        <SubPageHeader title={t("menu.nav.cart")} onBack={goProducts} theme={theme} />
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full" style={{ backgroundColor: theme.emptyBg }}>
              <ShoppingBagIcon className="h-10 w-10" style={{ color: theme.inactiveIcon }} />
            </div>
            <h2 className="mb-2 text-xl font-black" style={{ color: theme.text }}>{t("menu.cart.empty")}</h2>
            <p className="mb-8 max-w-[240px] text-sm" style={{ color: theme.textMuted }}>{t("menu.cart.emptyHint")}</p>
            <button type="button" onClick={goProducts} className="rounded-2xl px-8 py-3.5 font-bold active:scale-95" style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}>
              {t("menu.cart.browseMenu")}
            </button>
          </div>
        ) : (
          <div className="px-5 pt-2">
            <div className="mb-6">
              {lines.map((line) => (
                <CartItemCard
                  key={line.id}
                  line={line}
                  updateQty={runtime?.setQty}
                  remove={(id) => runtime?.setQty(id, 0)}
                  theme={theme}
                  settings={settings}
                />
              ))}
            </div>
            <div className="mb-4 space-y-3">
              <div className="flex justify-between text-sm font-semibold" style={{ color: theme.textMuted }}>
                <span>{t("menu.cart.subtotal")}</span>
                <span>{formatPrice(subtotal, settings, locale)}</span>
              </div>
              <div className="flex justify-between border-t pt-3 text-base font-black" style={{ color: theme.text, borderColor: theme.divider }}>
                <span>{t("menu.cart.grandTotal")}</span>
                <span>{formatPrice(subtotal, settings, locale)}</span>
              </div>
            </div>
            {!orderingEnabled ? (
              <div className="mb-4 rounded-2xl px-4 py-3 text-center text-sm font-bold" style={{ backgroundColor: theme.closedBannerBg, color: theme.closedBannerText }}>
                {t("menu.closed.ordersOff")}
              </div>
            ) : null}
            <button
              type="button"
              disabled={!orderingEnabled}
              onClick={() => { if (!isBuilder && orderingEnabled) runtime?.setCheckoutOpen?.(true); }}
              className="flex h-14 w-full items-center justify-center rounded-2xl font-bold active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
            >
              {orderingEnabled ? t("menu.cart.checkout") : t("menu.cart.ordersPaused")}
            </button>
          </div>
        )}
      </div>
    );
  }

  const showFab = screen === "products" && cartCount >= 0;

  return (
    <div dir={dir} className={shellClass} style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: bodyFontFamily, "--menu-scroll-thumb": theme.textMuted }}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain touch-pan-y menu-scroll">
        {screen === "products" && renderProductsPage()}
        {screen === "favorites" && renderFavoritesPage()}
        {screen === "notifications" && renderNotificationsPage()}
        {screen === "profile" && renderProfilePage()}
        {screen === "cart" && renderCartPage()}
      </div>

      {showFab ? (
        <button
          type="button"
          onClick={() => setScreen("cart")}
          className="absolute z-30 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg active:scale-95"
          style={{
            backgroundColor: theme.fabBg,
            color: theme.fabText,
            bottom: fabBottom,
            insetInlineEnd: "1.25rem",
            boxShadow: `0 8px 24px ${theme.overlay}`,
          }}
          aria-label={t("menu.nav.cart")}
        >
          <ShoppingBagIcon className="h-6 w-6" />
          {cartCount > 0 ? (
            <span
              className="absolute -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
              style={{ backgroundColor: theme.badgeBg, insetInlineEnd: "-4px" }}
            >
              {cartCount}
            </span>
          ) : null}
        </button>
      ) : null}
    </div>
  );
}
