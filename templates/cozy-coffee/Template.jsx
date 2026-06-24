"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { createPortal } from "react-dom";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import ItemPriceDisplay from "../_shared/parts/ItemPriceDisplay";
import { useOrderTracker } from "../../components/menu/useOrderTracker";
import { useGuestOrderNotifications } from "../../components/menu/useGuestOrderNotifications";
import { menuApi } from "../../features/menu/menu.api";
import SmartBanner from "../_shared/parts/SmartBanner";
import { resolveCozyTheme, useThemePreference } from "./theme.js";
import { resolveBodyFont, resolveDisplayFontStyle, VALID_DISPLAY_FONTS } from "./typography.js";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { computeUnitPrice, formatOptionPriceDisplay, shouldShowOptionPrice } from "../../lib/menu/optionPricing.js";

// ── ICONS ──
const SearchIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const HeartOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const HeartSolidIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>;
const StarIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const StarOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const StarSolidIcon = StarIcon;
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
const GridIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>;
const BellOutlineIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;
const SunIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>;
const MoonIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>;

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

function resolveCozyExtras(extras, menu, settings, t) {
  const bag = extras && typeof extras === "object" ? extras : {};
  const root = settings && typeof settings === "object" ? settings : {};
  const nested = root.extras && typeof root.extras === "object" ? root.extras : {};
  return {
    ...bag,
    appearanceMode: bag.appearanceMode === "dark" ? "dark" : "light",
    displayFont: VALID_DISPLAY_FONTS.includes(bag.displayFont) ? bag.displayFont : "script",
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
    if (!isBuilder) try { window.localStorage.setItem(`safrah:onboard:${menuId}`, "1"); } catch { /* ignore */ }
  }, [menuId, isBuilder]);
  return { show, dismiss };
}

function BottomNavShell({ isBuilder, children }) {
  if (isBuilder) {
    return (
      <div
        className="relative z-50 flex-shrink-0 px-3 pt-2"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
      >
        {children}
      </div>
    );
  }

  if (typeof document === "undefined") return null;
  const mountEl = document.getElementById("safrah-bottom-nav-mount");
  if (!mountEl) return null;

  return createPortal(
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[30] mx-auto w-full max-w-md px-3 pt-2"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="pointer-events-auto">{children}</div>
    </div>,
    mountEl,
  );
}

function ThemeToggleButton({ theme, onToggle }) {
  const { t, dir, locale } = useI18n();
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-10 h-10 rounded-full flex items-center justify-center active:scale-90 transition-transform"
      style={{ backgroundColor: theme.surface, border: `1px solid ${theme.cardBorder}`, color: theme.text }}
      aria-label={theme.mode === "dark" ? t("menu.theme.light") : t("menu.theme.dark")}
    >
      {theme.mode === "dark" ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
    </button>
  );
}

function NavTabButton({ active, onClick, children, theme, accent }) {
  return (
    <button type="button" onClick={onClick} className="relative flex flex-col items-center justify-center w-12 h-12 transition-all active:scale-90">
      {active ? (
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all"
          style={{ backgroundColor: accent, color: theme.ctaText }}
        >
          {children}
        </div>
      ) : (
        <div style={{ color: theme.inactiveIcon }}>{children}</div>
      )}
    </button>
  );
}

function SectionHeader({ title, theme, accent }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-black" style={{ color: theme.text }}>{title}</h2>
      <div className="mt-2 h-0.5 w-8 rounded-full" style={{ backgroundColor: accent }} />
    </div>
  );
}

function menuInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return null;
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0] || ""}${parts[1][0] || ""}`;
}

function CozyExploreHero({
  theme,
  primaryColor,
  extras,
  menu,
  logoUrl,
  coverUrl,
  displayFontStyle,
  isBuilder,
  unreadNotifications,
  onProfile,
  onNotifications,
  onToggleTheme,
}) {
  const { t } = useI18n();
  const coverImage = coverUrl || extras.onboardingHeroImage;
  const hasCover = Boolean(coverImage);
  const circleImage = coverImage || logoUrl || "";
  const greeting = extras.onboardingTitle || menu?.name || t("menu.restaurant.defaultName");
  const tagline = extras.onboardingTagline;
  const initials = menuInitials(menu?.name || extras.onboardingTitle);

  return (
    <div className="relative flex-shrink-0">
      <div className="relative h-40 overflow-hidden rounded-b-[2rem]">
        {hasCover ? (
          <>
            <img src={resolveAssetUrl(coverImage)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="absolute inset-0" style={{ background: theme.gradientOverlay }} />
          </>
        ) : (
          <>
            <div className="absolute inset-0" style={{ background: theme.heroFallbackGradient }} />
            <div className="absolute inset-0" style={{ background: theme.heroPattern }} />
          </>
        )}

        <div className="absolute top-3.5 inset-x-4 z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onProfile}
            className="h-9 w-9 overflow-hidden rounded-full active:scale-90 shadow-sm"
            style={{ backgroundColor: "rgba(255,255,255,0.16)", border: "2px solid rgba(255,255,255,0.22)" }}
            aria-label={t("menu.nav.profile")}
          >
            {logoUrl ? (
              <img src={resolveAssetUrl(logoUrl)} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-base">☕</span>
            )}
          </button>
          <div className="flex items-center gap-2">
            {!isBuilder ? (
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex h-9 w-9 items-center justify-center rounded-full active:scale-90"
                style={{ backgroundColor: "rgba(255,255,255,0.16)", color: "#fff" }}
                aria-label={theme.mode === "dark" ? t("menu.theme.light") : t("menu.theme.dark")}
              >
                {theme.mode === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onNotifications}
              className="relative flex h-9 w-9 items-center justify-center rounded-full active:scale-90"
              style={{ backgroundColor: "rgba(255,255,255,0.16)", color: "#fff" }}
              aria-label={t("menu.nav.notifications")}
            >
              <BellOutlineIcon className="h-4 w-4" />
              {unreadNotifications ? (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full" style={{ backgroundColor: primaryColor }} />
              ) : null}
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-20 -mt-14 flex justify-center pointer-events-none">
        <div
          className="pointer-events-auto h-28 w-28 overflow-hidden rounded-full border-[3px] shadow-lg"
          style={{ borderColor: theme.bg, backgroundColor: theme.emptyBg }}
        >
          {circleImage ? (
            <img src={resolveAssetUrl(circleImage)} alt="" className="h-full w-full object-cover" />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center text-white"
              style={{ background: `linear-gradient(145deg, ${primaryColor} 0%, ${theme.heroCurve} 100%)` }}
            >
              {initials ? (
                <span className="text-2xl font-black uppercase tracking-wide">{initials}</span>
              ) : (
                <span className="text-4xl">☕</span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 pt-3 pb-1 text-center">
        <h1 className="text-[1.35rem] font-black leading-snug" style={{ ...displayFontStyle, color: theme.text }}>
          {greeting}
        </h1>
        {tagline ? (
          <p className="mx-auto mt-1.5 max-w-[18rem] text-sm leading-relaxed" style={{ color: theme.textMuted }}>
            {tagline}
          </p>
        ) : null}
        {(extras.restaurantLocation || extras.openingHours) ? (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {extras.restaurantLocation ? (
              <span
                className="inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold"
                style={{ backgroundColor: theme.chipBg, color: theme.chipText }}
              >
                <MapPinIcon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: primaryColor }} />
                <span className="truncate">{extras.restaurantLocation}</span>
              </span>
            ) : null}
            {extras.openingHours ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold"
                style={{ backgroundColor: theme.chipBg, color: theme.chipText }}
              >
                <ClockIcon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: primaryColor }} />
                <span>{extras.openingHours}</span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CozyProductCard({ item, theme, accent, onPress, isFav, onToggleFav, settings, runtime, orderingEnabled }) {
  const { t, locale } = useI18n();
  const hasOptions = (item.optionGroups?.length > 0) || (item.option_groups?.length > 0);
  const unavailable = !isItemAvailable(item);
  return (
    <div
      className={`relative flex-shrink-0 w-[168px] cursor-pointer active:scale-[0.97] transition-transform${unavailable ? " opacity-75" : ""}`}
      onClick={onPress}
    >
      <div
        className="relative mt-10 rounded-[28px] px-4 pb-4 pt-14 shadow-lg"
        style={{ backgroundColor: theme.productCard, boxShadow: "0 8px 24px rgba(61,41,20,0.18)" }}
      >
        <div
          className="absolute -top-10 left-1/2 -translate-x-1/2 w-[88px] h-[88px] rounded-full overflow-hidden border-4 shadow-md"
          style={{ borderColor: theme.bg, backgroundColor: theme.emptyBg }}
        >
          {item.image
            ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-3xl">☕</div>}
        </div>
        <button
          type="button"
          onClick={(e) => onToggleFav(item.id, e)}
          className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center z-10 active:scale-90"
          style={{ backgroundColor: "rgba(0,0,0,0.25)" }}
        >
          {isFav ? <HeartSolidIcon className="w-3.5 h-3.5 text-red-400" /> : <HeartOutlineIcon className="w-3.5 h-3.5 text-white/80" />}
        </button>
        {unavailable ? (
          <span className="absolute top-3 left-3 z-10 rounded-full px-2 py-0.5 text-[9px] font-bold" style={{ backgroundColor: "rgba(0,0,0,0.5)", color: "#fff" }}>
            {t("menu.cart.unavailable")}
          </span>
        ) : null}
        <h4 className="font-bold text-sm leading-snug line-clamp-2 mb-1 text-center" style={{ color: theme.textOnDark }}>{item.name}</h4>
        {item.description ? (
          <p className="text-[10px] leading-snug line-clamp-1 text-center mb-2" style={{ color: "rgba(255,255,255,0.55)" }}>{item.description}</p>
        ) : null}
        <div className="flex items-center justify-between gap-2 mt-1">
          <ItemPriceDisplay
            item={item}
            settings={settings}
            locale={locale}
            className="flex-1 min-w-0 text-white"
            priceClassName="text-sm font-black text-white"
            saleClassName="text-sm font-black text-white"
            compareClassName="text-[10px] line-through text-white/60"
            showBadge={false}
          />
          {orderingEnabled && !unavailable ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (hasOptions) onPress();
                else runtime?.addToCart?.(item.id);
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 active:scale-90 shadow-md"
              style={{ backgroundColor: "#FFFFFF", color: theme.productCard }}
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CartItemCard({ line, updateQty, remove, theme, accent, settings }) {
  const { t, dir, locale } = useI18n();
  const item = line.item;
  if (!item) return null;
  const unitPrice = Number(line.unitPrice || 0);
  const total = unitPrice * line.quantity;
  return (
    <div className="rounded-2xl p-3 mb-4 flex items-center gap-3 relative" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
      <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
        {item.image
          ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-3xl" style={{ backgroundColor: theme.emptyBg }}>🍽️</div>}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-sm truncate mb-2" style={{ color: theme.text }}>{item.name}</h4>
        <div className="flex items-center justify-between">
          <div className="flex items-center rounded-full px-2 py-1 gap-2" style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}` }}>
            <button type="button" onClick={() => updateQty(line.id, line.quantity - 1)} className="w-6 h-6 flex items-center justify-center" style={{ color: theme.textMuted }}>
              <MinusIcon className="w-3 h-3" />
            </button>
            <span className="text-xs font-bold min-w-[1rem] text-center" style={{ color: theme.text }}>{line.quantity}</span>
            <button type="button" onClick={() => updateQty(line.id, line.quantity + 1)} className="w-6 h-6 flex items-center justify-center" style={{ color: theme.textMuted }}>
              <PlusIcon className="w-3 h-3" />
            </button>
          </div>
          <span className="font-black text-sm" style={{ color: accent }}>{formatPrice(total, settings, locale)}</span>
        </div>
      </div>
      <button type="button" onClick={() => remove(line.id)} className="absolute -left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg active:scale-90" style={{ backgroundColor: theme.mode === "dark" ? "#444" : "#1A1A1A" }}>
        <TrashIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function ProductDetailsPage({ item, runtime, accent, theme, onBack, onAdded, isFavorite, toggleFav, settings, orderingEnabled }) {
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
  const optionRowStyle = (checked) => ({
    backgroundColor: checked ? theme.surface : theme.inputBg,
    border: `1px solid ${checked ? accent : theme.inputBorder}`,
  });
  const bottomInset = "max(1rem, env(safe-area-inset-bottom, 0px))";

  return (
    <div dir={dir} className="flex h-full min-h-0 flex-col overflow-hidden text-right" style={{ backgroundColor: theme.bg, color: theme.text }}>
      <div className="relative flex-shrink-0 h-[8.75rem] rounded-b-[1.75rem]" style={{ backgroundColor: theme.heroCurve }}>
        <div className="absolute top-3 inset-x-4 flex justify-between items-center z-10">
          <button type="button" onClick={onBack} className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 shadow-sm" style={{ backgroundColor: "rgba(255,255,255,0.16)", color: "#fff" }}>
            <ArrowLeftIcon className="w-5 h-5 rotate-180" />
          </button>
          <button type="button" onClick={(e) => toggleFav(item.id, e)} className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 shadow-sm" style={{ backgroundColor: "rgba(255,255,255,0.16)" }}>
            {isFavorite ? <HeartSolidIcon className="w-4 h-4 text-red-400" /> : <HeartOutlineIcon className="w-4 h-4 text-white/85" />}
          </button>
        </div>
      </div>

      <div className="relative z-20 -mt-12 flex justify-center pointer-events-none">
        <div
          className="pointer-events-auto h-[6.75rem] w-[6.75rem] overflow-hidden rounded-full border-[3px] shadow-lg"
          style={{ borderColor: theme.bg, backgroundColor: theme.emptyBg }}
        >
          {item.image
            ? <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
            : <div className="flex h-full w-full items-center justify-center text-5xl">☕</div>}
        </div>
      </div>

      <div
        className="min-h-0 flex-1 overflow-y-auto menu-scroll px-5 pt-3"
        style={{ paddingBottom: `calc(5.75rem + ${bottomInset})` }}
      >
        <div
          className="mb-4 rounded-2xl px-4 py-3.5 text-right"
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.cardBorder}` }}
        >
          {item.categoryName ? (
            <span className="mb-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold" style={{ backgroundColor: theme.chipBg, color: theme.chipText }}>
              {item.categoryName}
            </span>
          ) : null}
          <h1 className="text-[1.2rem] font-black leading-snug" style={{ color: theme.text }}>{item.name}</h1>
          <div className="mt-2 inline-flex rounded-full px-3 py-1" style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}` }}>
            <ItemPriceDisplay
              item={item}
              settings={settings}
              locale={locale}
              priceClassName="text-base font-black"
              saleClassName="text-base font-black"
              compareClassName="text-xs line-through opacity-70"
            />
          </div>
        </div>

        {detailSummary ? (
          <p className="mb-5 px-0.5 text-sm leading-relaxed text-right" style={{ color: theme.textMuted }}>{detailSummary}</p>
        ) : null}

        {optionOnlyGroups.map((group) => {
          const picked = new Set(selectedMap.get(String(group.id)) ?? []);
          const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
          const max = Math.max(1, Number(group.max_select ?? 1));
          const multi = max > 1;
          return (
            <section key={group.id} className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-base font-black" style={{ color: theme.text }}>{group.name}</h3>
                <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: min > 0 ? "rgba(239,68,68,0.15)" : theme.chipBg, color: min > 0 ? theme.errorText : theme.chipText }}>
                  {min > 0 ? t("menu.option.required") : t("menu.option.optional")}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(group.options ?? []).map((option) => {
                  const id = normalizeOptionId(option.id);
                  const checked = picked.has(id);
                  return (
                    <label
                      key={option.id}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full transition-all cursor-pointer active:scale-[0.98] text-sm font-semibold"
                      style={{
                        backgroundColor: checked ? accent : theme.chipBg,
                        color: checked ? theme.ctaText : theme.chipText,
                        border: `1px solid ${checked ? accent : theme.inputBorder}`,
                      }}
                    >
                      <span>{option.name}</span>
                      {shouldShowOptionPrice({ option, group }) ? (
                        <span className="text-xs opacity-80">
                          {formatOptionPriceDisplay({
                            option,
                            group,
                            formatFn: (amount) => formatPrice(amount, settings, locale),
                          })}
                        </span>
                      ) : null}
                      <input type={multi ? "checkbox" : "radio"} checked={checked} onChange={(e) => pick(group, id, e.target.checked)} className="sr-only" />
                    </label>
                  );
                })}
              </div>
            </section>
          );
        })}

        {preferenceGroups.map((group) => {
          const key = prefKey(group);
          const inputType = group.preference_input_type ?? "single";
          const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
          return (
            <section key={group.id} className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-base font-black" style={{ color: theme.text }}>{group.name}</h3>
                <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: min > 0 ? "rgba(239,68,68,0.15)" : theme.badgeBg, color: min > 0 ? theme.errorText : theme.textMuted }}>
                  {min > 0 ? t("menu.option.required") : t("menu.option.optional")}
                </span>
              </div>
              {inputType === "text" ? (
                <textarea
                  value={String(preferencesMap[key] ?? "")}
                  onChange={(e) => setTextPref(group, e.target.value)}
                  placeholder={t("menu.option.notesPlaceholder")}
                  className="w-full rounded-2xl p-4 text-sm outline-none resize-none text-right"
                  style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text }}
                  rows={3}
                />
              ) : (
                <div className="space-y-2">
                  {(group.options ?? []).map((option) => {
                    const val = String(option.value ?? option.id);
                    const checked = (Array.isArray(preferencesMap[key]) ? preferencesMap[key] : []).includes(val);
                    return (
                      <label key={option.id} className="flex items-center p-4 rounded-2xl transition-all cursor-pointer active:scale-[0.98]" style={optionRowStyle(checked)}>
                        <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center ml-3" style={{ backgroundColor: checked ? accent : "transparent", borderColor: checked ? accent : theme.textSubtle }}>
                          {checked ? <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.ctaText }} /> : null}
                        </div>
                        <span className="font-semibold text-sm" style={{ color: theme.text }}>{option.name}</span>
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

      <div
        className="absolute inset-x-0 bottom-0 z-20 rounded-t-[1.75rem] border-t px-5 pt-3"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.cardBorder,
          boxShadow: "0 -8px 28px rgba(61,41,20,0.12)",
          paddingBottom: bottomInset,
        }}
      >
        {!orderingEnabled ? (
          <div className="mb-2 text-center text-xs font-bold" style={{ color: theme.closedBannerText }}>{t("menu.closed.ordersOff")}</div>
        ) : !selectionValid ? (
          <div className="mb-2 text-center text-xs font-bold" style={{ color: theme.errorText }}>{t("menu.option.selectRequired")}</div>
        ) : null}
        <div className="flex items-center gap-3">
          <div className="flex w-[7.25rem] flex-shrink-0 items-center justify-between rounded-full px-1.5 py-1.5" style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}` }}>
            <button type="button" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-50" style={{ backgroundColor: theme.card, color: theme.text }}>
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="text-base font-bold tabular-nums" style={{ color: theme.text }}>{qty}</span>
            <button type="button" onClick={() => setQty((q) => q + 1)} className="flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: theme.card, color: theme.text }}>
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            disabled={adding || !selectionValid || !orderingEnabled || !isItemAvailable(item)}
            onClick={handleAdd}
            className="flex h-12 min-w-0 flex-1 items-center justify-center rounded-full text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-50"
            style={{ backgroundColor: accent, color: theme.ctaText, boxShadow: `0 8px 18px -10px ${accent}` }}
          >
            {!isItemAvailable(item) ? t("menu.cart.unavailable") : adding ? t("menu.cart.adding") : orderingEnabled ? t("menu.cart.addFor", { price: formatPrice(totalPrice, settings, locale) }) : t("menu.cart.ordersPaused")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CozyCoffeeTemplate({ menu, categories, settings, runtime, builder }) {
  const { t, dir, locale } = useI18n();
  const primaryColor = settings?.primaryColor || "#C4A77D";
  const extras = useMemo(() => resolveCozyExtras(settings?.extras ?? {}, menu, settings, t), [settings, menu, t]);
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
  const scrollPadClass = isBuilder ? "pb-4" : "pb-28";

  const defaultMode = extras.appearanceMode === "dark" ? "dark" : "light";
  const { mode, toggle: toggleTheme } = useThemePreference(defaultMode, menu?.id, isBuilder);
  const theme = useMemo(() => resolveCozyTheme(mode, primaryColor), [mode, primaryColor]);

  const [history, setHistory] = useState(["explore"]);
  const activePage = history[history.length - 1] || "explore";
  const [searchQ, setSearchQ] = useState("");
  const [activeTab, setActiveTab] = useState("explore");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");

  const [generalRestaurantRating, setGeneralRestaurantRating] = useState(0);
  const [generalComment, setGeneralComment] = useState("");
  const [submittingGeneral, setSubmittingGeneral] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [generalSuccess, setGeneralSuccess] = useState(false);
  const [publicReviews, setPublicReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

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
    if (activeTab === "notifications") markNotificationsRead();
  }, [activeTab, markNotificationsRead]);

  useEffect(() => {
    if (activeTab === "reviews" && menu?.id) {
      setLoadingReviews(true);
      menuApi.getMenuRatings(menu.id, { per_page: 10 })
        .then((res) => { if (res && Array.isArray(res.data)) setPublicReviews(res.data); })
        .catch(() => {})
        .finally(() => setLoadingReviews(false));
    }
  }, [activeTab, menu?.id]);

  const handleSubmitGeneralRating = async () => {
    setGeneralError("");
    if (generalRestaurantRating < 1) { setGeneralError(t("menu.reviews.selectRating")); return; }
    setSubmittingGeneral(true);
    try {
      await menuApi.submitPublicRating({
        menu_id: Number(menu?.id),
        restaurant_rating: generalRestaurantRating,
        service_rating: generalRestaurantRating,
        comment: generalComment.trim() || undefined,
        source: "cozy-coffee:general",
      });
      setGeneralSuccess(true);
      setGeneralRestaurantRating(0);
      setGeneralComment("");
    } catch (err) {
      setGeneralError(err?.message || t("menu.reviews.submitError"));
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
    if (selectedCategoryId !== "all") items = items.filter((i) => String(i.categoryId) === selectedCategoryId);
    if (searchQ.trim()) {
      const q = searchQ.toLowerCase();
      items = items.filter((i) => i.name.toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q));
    }
    return items;
  }, [allItems, searchQ, selectedCategoryId]);

  const navigateTo = useCallback((page) => setHistory((prev) => [...prev, page]), []);
  const navigateBack = useCallback(() => setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev)), []);
  const navTab = useCallback((tab) => {
    setActiveTab(tab);
    setHistory([tab]);
    setSearchQ("");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const renderProductRail = (items) => (
    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar -mx-1 px-1">
      {items.map((item) => (
        <CozyProductCard
          key={item.id}
          item={item}
          theme={theme}
          accent={primaryColor}
          settings={settings}
          runtime={runtime}
          orderingEnabled={orderingEnabled}
          isFav={favorites.includes(String(item.id))}
          onToggleFav={toggleFav}
          onPress={() => navigateTo(`product:${item.id}`)}
        />
      ))}
    </div>
  );

  if (showOnboarding) {
    const heroImage = extras.onboardingHeroImage || coverUrl;
    return (
      <div dir={dir} className="fixed inset-0 z-[200] flex flex-col overflow-hidden select-none" style={{ backgroundColor: theme.bg, color: theme.text }}>
        <div className="relative flex-1 min-h-0">
          {heroImage ? (
            <>
              <img src={resolveAssetUrl(heroImage)} alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0.5) 100%)" }} />
            </>
          ) : (
            <div className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${theme.bg} 0%, #3D2914 100%)` }} />
          )}
          <div className="relative z-10 flex flex-col h-full justify-between p-6 pt-10 pb-8">
            <div className="text-center">
              {logoUrl ? (
                <img src={resolveAssetUrl(logoUrl)} alt="" className="h-12 mx-auto object-contain mb-2" />
              ) : (
                <p className="text-3xl text-white" style={displayFontStyle}>{menu?.name || t("menu.restaurant.defaultName")}</p>
              )}
            </div>
            <div className="text-center max-w-sm mx-auto">
              <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug mb-3">{extras.onboardingTitle || menu?.name || t("menu.onboarding.titleFallback")}</h1>
              <p className="text-sm text-white/75 leading-relaxed">{extras.onboardingTagline || t("menu.onboarding.tagline")}</p>
            </div>
            <button
              type="button"
              onClick={dismissOnboarding}
              className="w-full max-w-xs mx-auto h-14 rounded-full font-bold text-base active:scale-95 transition-all"
              style={{ backgroundColor: primaryColor, color: theme.ctaText, boxShadow: `0 8px 24px -6px ${primaryColor}` }}
            >
              {t("menu.onboarding.startOrder")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderExplorePage() {
    return (
      <div className={`flex flex-col gap-0 ${scrollPadClass}`} style={{ backgroundColor: theme.bg, color: theme.text }}>
        <CozyExploreHero
          theme={theme}
          primaryColor={primaryColor}
          extras={extras}
          menu={menu}
          logoUrl={logoUrl}
          coverUrl={coverUrl}
          displayFontStyle={displayFontStyle}
          isBuilder={isBuilder}
          unreadNotifications={unreadNotifications}
          onProfile={() => navTab("profile")}
          onNotifications={() => navTab("notifications")}
          onToggleTheme={toggleTheme}
        />

        <div className="relative z-20 -mt-1 px-5">
          <div className="relative mb-4">
            <SearchIcon className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: theme.searchPlaceholder }} />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={t("menu.search.placeholder")}
              className="w-full rounded-full py-3.5 pr-12 pl-4 text-sm font-semibold outline-none shadow-sm"
              style={{ backgroundColor: theme.searchBg, color: theme.searchText, border: `1px solid ${theme.cardBorder}` }}
            />
          </div>

          {!orderingEnabled ? (
            <div className="mb-4 rounded-2xl px-4 py-3 text-center text-sm font-bold" style={{ backgroundColor: theme.closedBannerBg, color: theme.closedBannerText, border: `1px solid ${theme.closedBannerBorder}` }}>
              {t("menu.closed.banner")}
            </div>
          ) : null}

          <div className="mb-5 overflow-hidden rounded-2xl" style={{ border: `1px solid ${theme.cardBorder}` }}>
            <SmartBanner variant="bistro" settings={settings} flatItems={allItems} locale={locale} primaryColor={primaryColor} onNavigate={navigateTo} />
          </div>

          {!searchQ && categories?.length > 0 ? (
            <div className="mb-4">
              <h2 className="mb-3 text-base font-black" style={{ color: theme.text }}>{t("menu.categories.title")}</h2>
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId("all")}
                  className="flex flex-shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-all active:scale-95"
                  style={{
                    backgroundColor: selectedCategoryId === "all" ? primaryColor : theme.chipBg,
                    color: selectedCategoryId === "all" ? theme.ctaText : theme.chipText,
                  }}
                >
                  <GridIcon className="h-4 w-4" />
                  {t("menu.search.all")}
                </button>
                {categories.map((c) => {
                  const active = selectedCategoryId === String(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(String(c.id))}
                      className="flex flex-shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-all active:scale-95"
                      style={{
                        backgroundColor: active ? primaryColor : theme.chipBg,
                        color: active ? theme.ctaText : theme.chipText,
                      }}
                    >
                      {c.emoji ? <span>{c.emoji}</span> : null}
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-2 flex flex-col gap-8 px-5 pb-8">
          {searchQ ? (
            <div>
              <SectionHeader title={t("menu.search.resultsCount", { count: filteredItems.length })} theme={theme} accent={primaryColor} />
              {renderProductRail(filteredItems)}
            </div>
          ) : selectedCategoryId !== "all" ? (
            <div>
              <SectionHeader title={categories.find((c) => String(c.id) === selectedCategoryId)?.name || ""} theme={theme} accent={primaryColor} />
              {renderProductRail(filteredItems)}
            </div>
          ) : (
            categories?.map((cat) => {
              const catItems = allItems.filter((item) => item.categoryId === String(cat.id));
              if (!catItems.length) return null;
              return (
                <div key={cat.id}>
                  <SectionHeader title={cat.name} theme={theme} accent={primaryColor} />
                  {renderProductRail(catItems)}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  function renderNotificationsPage() {
    return (
      <div className={`flex flex-col pt-6 ${scrollPadClass} px-5`} style={{ backgroundColor: theme.bg }}>
        <div className="flex items-center gap-4 mb-6">
          <button type="button" onClick={() => navTab("explore")} className="w-10 h-10 rounded-full flex items-center justify-center active:scale-90" style={{ backgroundColor: theme.surface, border: `1px solid ${theme.cardBorder}`, color: theme.text }}>
            <ArrowLeftIcon className="w-5 h-5 rotate-180" />
          </button>
          <h2 className="text-xl font-black" style={{ color: theme.text }}>{t("menu.nav.notifications")}</h2>
        </div>
        {dynamicNotifications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center mt-20">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: theme.emptyBg }}>
              <BellOutlineIcon className="w-10 h-10" style={{ color: theme.inactiveIcon }} />
            </div>
            <h3 className="text-lg font-black mb-2" style={{ color: theme.text }}>{t("menu.notifications.empty")}</h3>
            <p className="text-sm max-w-[240px]" style={{ color: theme.textMuted }}>{t("menu.notifications.emptyHint")}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {dynamicNotifications.map((n, i) => (
              <div key={n.id} className="p-4 rounded-2xl flex items-start gap-4" style={{ backgroundColor: i === 0 ? theme.card : theme.surface, border: `1px solid ${theme.cardBorder}` }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-2xl" style={{ backgroundColor: theme.emptyBg }}>{n.emoji}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm" style={{ color: theme.text }}>{n.title}</h4>
                    <span className="text-[10px]" style={{ color: theme.textSubtle }}>{n.time}</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: theme.textMuted }}>{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderFavoritesPage() {
    const favItems = allItems.filter((i) => favorites.includes(String(i.id)));
    return (
      <div className={`flex flex-col pt-6 ${scrollPadClass} px-5`} style={{ backgroundColor: theme.bg }}>
        <h2 className="text-xl font-black mb-6" style={{ color: theme.text }}>{t("menu.favorites.title")}</h2>
        {favItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center mt-20">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: theme.emptyBg }}>
              <HeartOutlineIcon className="w-10 h-10" style={{ color: theme.inactiveIcon }} />
            </div>
            <h3 className="text-lg font-black mb-2" style={{ color: theme.text }}>{t("menu.favorites.empty")}</h3>
            <p className="text-sm mb-8 max-w-[240px]" style={{ color: theme.textMuted }}>{t("menu.favorites.emptyHint")}</p>
            <button type="button" onClick={() => navTab("explore")} className="px-8 py-3.5 rounded-full font-bold active:scale-95" style={{ backgroundColor: primaryColor, color: theme.ctaText }}>
              {t("menu.favorites.discoverMenu")}
            </button>
          </div>
        ) : renderProductRail(favItems)}
      </div>
    );
  }

  function renderReviewsPage() {
    return (
      <div className={`flex flex-col pt-6 ${scrollPadClass} px-5`} style={{ backgroundColor: theme.bg }}>
        <h2 className="text-xl font-black mb-6" style={{ color: theme.text }}>{t("menu.reviews.title")}</h2>
        {generalSuccess ? (
          <div className="rounded-2xl p-6 flex flex-col items-center text-center mb-6" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
            <div className="text-4xl mb-4">❤️</div>
            <h3 className="text-lg font-black mb-2" style={{ color: theme.text }}>{t("menu.reviews.thanks")}</h3>
            <button type="button" onClick={() => setGeneralSuccess(false)} className="mt-4 px-6 py-2.5 rounded-full font-bold text-xs" style={{ backgroundColor: primaryColor, color: theme.ctaText }}>
              {t("menu.reviews.anotherShort")}
            </button>
          </div>
        ) : (
          <div className="rounded-2xl p-6 flex flex-col items-center text-center mb-6" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
            <h3 className="text-lg font-bold mb-2" style={{ color: theme.text }}>{t("menu.reviews.experienceQuestion")}</h3>
            <div className="flex items-center gap-3 mb-6" dir="ltr">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setGeneralRestaurantRating(star)} className="active:scale-90 transition-transform">
                  <StarIcon className="w-10 h-10" style={{ color: generalRestaurantRating >= star ? "#FBBF24" : theme.starInactive }} />
                </button>
              ))}
            </div>
            <textarea
              value={generalComment}
              onChange={(e) => setGeneralComment(e.target.value)}
              placeholder={t("menu.reviews.commentPlaceholder")}
              className="w-full rounded-2xl p-4 text-sm outline-none resize-none mb-4 text-right"
              style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text }}
              rows={4}
            />
            {generalError ? <div className="text-xs font-bold mb-3" style={{ color: theme.errorText }}>{generalError}</div> : null}
            <button
              type="button"
              disabled={submittingGeneral}
              onClick={handleSubmitGeneralRating}
              className="w-full h-12 rounded-full font-bold active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: primaryColor, color: theme.ctaText }}
            >
              {submittingGeneral ? t("menu.reviews.submitting") : t("menu.reviews.submit")}
            </button>
          </div>
        )}
        <h3 className="text-base font-black mb-4" style={{ color: theme.text }}>{t("menu.reviews.customers")}</h3>
        {loadingReviews ? (
          <div className="text-center text-sm py-4" style={{ color: theme.textMuted }}>{t("menu.reviews.loading")}</div>
        ) : publicReviews.length === 0 ? (
          <div className="p-6 rounded-2xl text-center text-sm font-semibold" style={{ backgroundColor: theme.surface, color: theme.textMuted, border: `1px solid ${theme.cardBorder}` }}>
            {t("menu.reviews.none")}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {publicReviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-sm" style={{ color: theme.text }}>{rev.guest_name || t("menu.reviews.guest")}</h4>
                  <div className="flex items-center gap-0.5" dir="ltr">
                    {[...Array(5)].map((_, idx) => (
                      <StarIcon key={idx} className="w-3 h-3" style={{ color: idx < (rev.restaurant_rating || 0) ? "#FBBF24" : theme.starInactive }} />
                    ))}
                  </div>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: theme.textMuted }}>{rev.comment || t("menu.reviews.noComment")}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function renderProfilePage() {
    const profileCover = coverUrl || "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80";
    return (
      <div className={`flex flex-col ${scrollPadClass}`} style={{ backgroundColor: theme.bg }}>
        <div className="relative w-full h-44 flex-shrink-0">
          <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: `url('${resolveAssetUrl(profileCover)}')` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${theme.bg}, transparent)` }} />
          <div className="absolute top-4 left-4">
            {!isBuilder ? <ThemeToggleButton theme={theme} onToggle={toggleTheme} /> : null}
          </div>
        </div>
        <div className="px-5 -mt-14 relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-xl border-4 flex justify-center items-center mb-4" style={{ borderColor: theme.bg, backgroundColor: theme.card }}>
              {logoUrl ? <img src={resolveAssetUrl(logoUrl)} alt="" className="w-full h-full object-contain" /> : <span className="text-4xl">🍽️</span>}
            </div>
            <h2 className="text-2xl font-black" style={{ color: theme.text, ...displayFontStyle }}>{menu?.name || t("menu.restaurant.defaultName")}</h2>
            {extras.restaurantLocation ? <p className="text-sm mt-1" style={{ color: theme.textMuted }}>{extras.restaurantLocation}</p> : null}
          </div>
          <div className="rounded-2xl p-5 mb-6 space-y-5" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ backgroundColor: theme.emptyBg }}>
                <ClockIcon className="w-5 h-5" style={{ color: theme.textMuted }} />
              </div>
              <div>
                <p className="text-xs font-bold mb-0.5" style={{ color: theme.textSubtle }}>{t("menu.restaurant.hoursLabel")}</p>
                <p className="text-sm font-semibold" style={{ color: theme.text }}>{extras.openingHours || t("menu.restaurant.hoursUnknown")}</p>
              </div>
            </div>
            <div className="w-full h-px" style={{ backgroundColor: theme.divider }} />
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ backgroundColor: theme.emptyBg }}>
                <PhoneIcon className="w-5 h-5" style={{ color: theme.textMuted }} />
              </div>
              <div>
                <p className="text-xs font-bold mb-0.5" style={{ color: theme.textSubtle }}>{t("menu.restaurant.phoneLabel")}</p>
                <p className="text-sm font-semibold" style={{ color: theme.text }}>{extras.contactPhone || t("menu.cart.unavailable")}</p>
              </div>
            </div>
            {extras.instagramUrl ? (
              <>
                <div className="w-full h-px" style={{ backgroundColor: theme.divider }} />
                <a href={extras.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500">
                    <InstagramIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold mb-0.5" style={{ color: theme.textSubtle }}>{t("menu.restaurant.instagramLabel")}</p>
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
              className="block rounded-2xl p-4 mb-6 active:scale-[0.98] transition-transform"
              style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}
            >
              <div className="w-full h-28 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.emptyBg }}>
                <MapPinIcon className="w-8 h-8" style={{ color: primaryColor }} />
              </div>
              <p className="text-center font-bold text-sm mt-3 line-clamp-1" style={{ color: theme.text }}>{extras.restaurantLocation || t("menu.restaurant.location")}</p>
            </a>
          ) : null}
          {extras.aboutStory ? (
            <div className="rounded-2xl p-5" style={{ backgroundColor: theme.card, border: `1px solid ${theme.cardBorder}` }}>
              <h3 className="font-black mb-3" style={{ color: theme.text }}>{t("menu.restaurant.ourStory")}</h3>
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
    if (lines.length === 0) {
      return (
        <div className={`flex flex-1 flex-col items-center justify-center p-8 text-center ${scrollPadClass}`} style={{ backgroundColor: theme.bg }}>
          <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: theme.emptyBg }}>
            <ShoppingBagOutline className="w-10 h-10" style={{ color: theme.inactiveIcon }} />
          </div>
          <h2 className="text-xl font-black mb-2" style={{ color: theme.text }}>{t("menu.cart.empty")}</h2>
          <p className="text-sm mb-8 max-w-[240px]" style={{ color: theme.textMuted }}>{t("menu.cart.emptyHint")}</p>
          <button type="button" onClick={() => navTab("explore")} className="px-8 py-3.5 rounded-full font-bold active:scale-95" style={{ backgroundColor: primaryColor, color: theme.ctaText }}>
            {t("menu.cart.browseMenu")}
          </button>
        </div>
      );
    }
    return (
      <div className={`flex flex-col pt-6 ${scrollPadClass} px-5`} style={{ backgroundColor: theme.bg }}>
        <h2 className="text-lg font-black mb-6 text-center" style={{ color: theme.text }}>{t("menu.nav.cart")}</h2>
        <div className="flex-1 overflow-y-auto menu-scroll mb-6">
          {lines.map((line) => (
            <CartItemCard
              key={line.id}
              line={line}
              updateQty={runtime?.setQty}
              remove={(id) => runtime?.setQty(id, 0)}
              theme={theme}
              accent={primaryColor}
              settings={settings}
            />
          ))}
        </div>
        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-sm font-semibold" style={{ color: theme.textMuted }}>
            <span>{t("menu.cart.subtotal")}</span>
            <span>{formatPrice(subtotal, settings, locale)}</span>
          </div>
          <div className="flex justify-between text-base font-black pt-3 border-t" style={{ color: theme.text, borderColor: theme.divider }}>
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
          className="w-full h-14 rounded-full font-bold flex justify-center items-center active:scale-95 disabled:opacity-50"
          style={{ backgroundColor: primaryColor, color: theme.ctaText }}
        >
          {orderingEnabled ? t("menu.cart.checkout") : t("menu.cart.ordersPaused")}
        </button>
      </div>
    );
  }

  if (activePage.startsWith("product:")) {
    const id = activePage.split(":")[1];
    const item = allItems.find((i) => String(i.id) === id);
    if (item) {
      return (
        <div
          dir={dir}
          className={`relative mx-auto flex w-full max-w-md flex-col overflow-hidden text-right ${isBuilder ? "h-[720px] max-h-[720px]" : "h-[100dvh] max-h-[100dvh]"}`}
          style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: bodyFontFamily, "--menu-scroll-thumb": theme.textMuted }}
        >
          <ProductDetailsPage
            item={item}
            runtime={runtime}
            accent={primaryColor}
            theme={theme}
            settings={settings}
            orderingEnabled={orderingEnabled}
            onBack={navigateBack}
            onAdded={navigateBack}
            isFavorite={favorites.includes(String(item.id))}
            toggleFav={toggleFav}
          />
        </div>
      );
    }
  }

  const navPill = (
    <div
      className="mx-auto max-w-md rounded-[28px] border px-3 py-2 backdrop-blur-md"
      style={{
        backgroundColor: theme.navPillBg,
        borderColor: theme.navBorder,
        boxShadow: theme.mode === "dark" ? "0 8px 32px rgba(0,0,0,0.45)" : "0 4px 20px rgba(61,41,20,0.08)",
      }}
    >
      <div className="relative flex h-[52px] w-full items-center justify-around">
        <NavTabButton active={activeTab === "explore"} onClick={() => navTab("explore")} theme={theme} accent={primaryColor}>
          {activeTab === "explore" ? <HomeSolidIcon className="w-5 h-5" /> : <HomeOutlineIcon className="w-6 h-6" />}
        </NavTabButton>
        <NavTabButton active={activeTab === "favorites"} onClick={() => navTab("favorites")} theme={theme} accent={primaryColor}>
          {activeTab === "favorites" ? <HeartSolidIcon className="w-5 h-5" /> : <HeartOutlineIcon className="w-6 h-6" />}
        </NavTabButton>
        <div className="relative">
          <NavTabButton active={activeTab === "cart"} onClick={() => navTab("cart")} theme={theme} accent={primaryColor}>
            {activeTab === "cart" ? <CartSolidIcon className="w-5 h-5" /> : <CartOutlineIcon className="w-6 h-6" />}
          </NavTabButton>
          {cartCount > 0 ? (
            <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[9px] font-black text-white" style={{ backgroundColor: "#EF4444" }}>
              {cartCount}
            </span>
          ) : null}
        </div>
        <NavTabButton active={activeTab === "reviews"} onClick={() => navTab("reviews")} theme={theme} accent={primaryColor}>
          {activeTab === "reviews" ? <StarSolidIcon className="w-5 h-5" /> : <StarOutlineIcon className="w-6 h-6" />}
        </NavTabButton>
        <NavTabButton active={activeTab === "profile"} onClick={() => navTab("profile")} theme={theme} accent={primaryColor}>
          {activeTab === "profile" ? <UserSolidIcon className="w-5 h-5" /> : <UserOutlineIcon className="w-6 h-6" />}
        </NavTabButton>
      </div>
    </div>
  );

  return (
    <div dir={dir} className={shellClass} style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: bodyFontFamily, "--menu-scroll-thumb": theme.textMuted }}>
      <div className={`min-h-0 flex-1 overflow-y-auto overscroll-y-contain touch-pan-y menu-scroll ${scrollPadClass}`}>
        {activeTab === "explore" && renderExplorePage()}
        {activeTab === "cart" && renderCartPage()}
        {activeTab === "favorites" && renderFavoritesPage()}
        {activeTab === "reviews" && renderReviewsPage()}
        {activeTab === "profile" && renderProfilePage()}
        {activeTab === "notifications" && renderNotificationsPage()}
      </div>

      <BottomNavShell isBuilder={isBuilder}>{navPill}</BottomNavShell>
    </div>
  );
}
