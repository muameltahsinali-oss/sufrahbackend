"use client";

import { useCallback, useState } from "react";

/** @typedef {"dark" | "light"} AppearanceMode */

function hexToRgba(hex, alpha) {
  const raw = String(hex || "#C4A77D").replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return `rgba(196, 167, 125, ${alpha})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Warm coffee-shop palette — cream backgrounds, chocolate product cards, tan accents.
 * @param {AppearanceMode} mode
 * @param {string} [primaryColor]
 */
export function resolveCozyTheme(mode, primaryColor = "#C4A77D") {
  const accent = primaryColor;
  const isDark = mode === "dark";
  const glowAccent = hexToRgba(accent, 0.4);
  const accentRing = hexToRgba(accent, 0.28);

  if (isDark) {
    return {
      mode,
      bg: "#1A1410",
      surface: "#2A2118",
      card: "#352618",
      productCard: "#3D2914",
      cardBorder: "#4A3828",
      text: "#FAF7F2",
      textMuted: "#B8A99A",
      textSubtle: "#8A7B6C",
      textOnDark: "#FFFFFF",
      navBg: "rgba(26,20,16,0.94)",
      navBorder: "#3D3228",
      navPillBg: "rgba(42,33,24,0.92)",
      searchBg: "#352618",
      searchText: "#FAF7F2",
      searchPlaceholder: "#8A7B6C",
      inputBg: "#352618",
      inputBorder: "#4A3828",
      chipBg: "#352618",
      chipText: "#B8A99A",
      accent,
      glowAccent,
      accentRing,
      ctaText: "#FFFFFF",
      overlay: "rgba(0,0,0,0.55)",
      gradientOverlay: "linear-gradient(to top, rgba(61,41,20,0.95) 0%, rgba(61,41,20,0.4) 60%, transparent 100%)",
      heroCurve: "#3D2914",
      heroBlur: "rgba(26,20,16,0.75)",
      heroFallbackGradient: `linear-gradient(160deg, #3D2914 0%, ${hexToRgba(accent, 0.72)} 48%, #2A2118 100%)`,
      heroPattern: `radial-gradient(ellipse 75% 55% at 88% 12%, ${hexToRgba(accent, 0.32)} 0%, transparent 58%), radial-gradient(ellipse 55% 45% at 8% 88%, ${hexToRgba(accent, 0.18)} 0%, transparent 52%)`,
      emptyBg: "#352618",
      divider: "#4A3828",
      inactiveIcon: "#6B5D4F",
      badgeBg: "rgba(196,167,125,0.25)",
      closedBannerBg: "rgba(251,191,36,0.12)",
      closedBannerText: "#FCD34D",
      closedBannerBorder: "rgba(251,191,36,0.3)",
      errorText: "#F87171",
      starInactive: "#4B5563",
    };
  }

  return {
    mode,
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    card: "#FFFFFF",
    productCard: "#3D2914",
    cardBorder: "#E8DFD4",
    text: "#3D2914",
    textMuted: "#7A6B5C",
    textSubtle: "#A89888",
    textOnDark: "#FFFFFF",
    navBg: "rgba(255,255,255,0.96)",
    navBorder: "#E8DFD4",
    navPillBg: "rgba(255,255,255,0.96)",
    searchBg: "#FFFFFF",
    searchText: "#3D2914",
    searchPlaceholder: "#A89888",
    inputBg: "#F5EDE3",
    inputBorder: "#E8DFD4",
    chipBg: "#F0EBE3",
    chipText: "#7A6B5C",
    accent,
    glowAccent,
    accentRing,
    ctaText: "#FFFFFF",
    overlay: "rgba(61,41,20,0.35)",
    gradientOverlay: "linear-gradient(to top, rgba(61,41,20,0.92) 0%, rgba(61,41,20,0.35) 55%, transparent 100%)",
    heroCurve: "#3D2914",
    heroBlur: "rgba(250,247,242,0.88)",
    heroFallbackGradient: `linear-gradient(160deg, #3D2914 0%, ${hexToRgba(accent, 0.88)} 50%, #5C3D28 100%)`,
    heroPattern: `radial-gradient(ellipse 75% 55% at 88% 12%, ${hexToRgba(accent, 0.38)} 0%, transparent 58%), radial-gradient(ellipse 55% 45% at 8% 88%, ${hexToRgba(accent, 0.22)} 0%, transparent 52%)`,
    emptyBg: "#F5EDE3",
    divider: "#E8DFD4",
    inactiveIcon: "#C4B5A5",
    badgeBg: "rgba(196,167,125,0.9)",
    closedBannerBg: "#FEF3C7",
    closedBannerText: "#92400E",
    closedBannerBorder: "#FDE68A",
    errorText: "#DC2626",
    starInactive: "#E8DFD4",
  };
}

/**
 * @param {AppearanceMode} defaultMode
 * @param {string|number|null|undefined} menuId
 * @param {boolean} isBuilder
 */
export function useThemePreference(defaultMode, menuId, isBuilder) {
  const builderMode = defaultMode === "light" ? "light" : "dark";
  const [guestMode, setGuestModeState] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return builderMode;
    try {
      const saved = window.localStorage.getItem(`safrah:theme:${menuId}`);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      /* ignore */
    }
    return builderMode;
  });

  const mode = isBuilder ? builderMode : guestMode;

  const setMode = useCallback(
    (next) => {
      if (isBuilder) return;
      const resolved = next === "light" ? "light" : "dark";
      setGuestModeState(resolved);
      if (menuId) {
        try {
          window.localStorage.setItem(`safrah:theme:${menuId}`, resolved);
        } catch {
          /* ignore */
        }
      }
    },
    [menuId, isBuilder],
  );

  const toggle = useCallback(() => {
    setMode(mode === "dark" ? "light" : "dark");
  }, [mode, setMode]);

  return { mode, setMode, toggle };
}
