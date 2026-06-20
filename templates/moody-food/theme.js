"use client";

import { useCallback, useState } from "react";

/** @typedef {"dark" | "light"} AppearanceMode */

/**
 * @param {AppearanceMode} mode
 * @param {string} [primaryColor]
 */
export function resolveMoodyTheme(mode, primaryColor = "#FFB38E") {
  const accent = primaryColor;
  const isDark = mode === "dark";

  if (isDark) {
    return {
      mode,
      bg: "#1A1A1A",
      surface: "#252525",
      card: "#2D2D2D",
      cardBorder: "#3A3A3A",
      text: "#FFFFFF",
      textMuted: "#A3A3A3",
      textSubtle: "#737373",
      navBg: "#1A1A1A",
      navBorder: "#333333",
      searchBg: "#FFFFFF",
      searchText: "#1A1A1A",
      searchPlaceholder: "#9CA3AF",
      inputBg: "#333333",
      inputBorder: "#444444",
      accent,
      ctaText: "#1A1A1A",
      overlay: "rgba(0,0,0,0.6)",
      emptyBg: "#333333",
      divider: "#3A3A3A",
      inactiveIcon: "#6B7280",
      badgeBg: "#333333",
      closedBannerBg: "rgba(251,191,36,0.12)",
      closedBannerText: "#FCD34D",
      closedBannerBorder: "rgba(251,191,36,0.3)",
      errorText: "#F87171",
      starInactive: "#4B5563",
    };
  }

  return {
    mode,
    bg: "#F9F9F9",
    surface: "#FFFFFF",
    card: "#FFFFFF",
    cardBorder: "#E5E7EB",
    text: "#1A1A1A",
    textMuted: "#737373",
    textSubtle: "#9CA3AF",
    navBg: "#FFFFFF",
    navBorder: "#E5E7EB",
    searchBg: "#FFFFFF",
    searchText: "#1A1A1A",
    searchPlaceholder: "#9CA3AF",
    inputBg: "#F3F4F6",
    inputBorder: "#E5E7EB",
    accent,
    ctaText: "#1A1A1A",
    overlay: "rgba(0,0,0,0.4)",
    emptyBg: "#F3F4F6",
    divider: "#E5E7EB",
    inactiveIcon: "#D1D5DB",
    badgeBg: "#F3F4F6",
    closedBannerBg: "#FEF3C7",
    closedBannerText: "#92400E",
    closedBannerBorder: "#FDE68A",
    errorText: "#DC2626",
    starInactive: "#E5E7EB",
  };
}

/**
 * @param {AppearanceMode} defaultMode
 * @param {string|number|null|undefined} menuId
 * @param {boolean} isBuilder
 */
export function useThemePreference(defaultMode, menuId, isBuilder) {
  const [mode, setModeState] = useState(() => {
    if (isBuilder || typeof window === "undefined" || !menuId) return defaultMode;
    try {
      const saved = window.localStorage.getItem(`safrah:theme:${menuId}`);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      /* ignore */
    }
    return defaultMode;
  });

  const setMode = useCallback(
    (next) => {
      const resolved = next === "light" ? "light" : "dark";
      setModeState(resolved);
      if (!isBuilder && menuId) {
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
