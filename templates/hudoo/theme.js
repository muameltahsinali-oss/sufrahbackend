"use client";

import { useCallback, useState } from "react";

/** @typedef {"dark" | "light"} AppearanceMode */

const DEFAULT_SECONDARY = "#4A3C31";

function normalizeHex(hex) {
  let h = String(hex || "").trim();
  if (!/^#/.test(h)) return "";
  if (/^#([0-9a-fA-F]{3})$/.test(h)) {
    const r = h[1];
    const g = h[2];
    const b = h[3];
    h = `#${r}${r}${g}${g}${b}${b}`;
  }
  if (!/^#([0-9a-fA-F]{6})$/.test(h)) return "";
  return h.toLowerCase();
}

function hexToRgb(hex) {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const n = parseInt(normalized.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function hexToRgba(hex, alpha) {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(74, 60, 49, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

/**
 * Earth-tone palette inspired by the warm café reference.
 * @param {AppearanceMode} mode
 * @param {string} [primaryColor]
 * @param {string} [secondaryColor]
 */
export function resolveHudooTheme(mode, primaryColor = "#C4A484", secondaryColor = DEFAULT_SECONDARY) {
  const accent = normalizeHex(primaryColor) || "#c4a484";
  const secondary = normalizeHex(secondaryColor) || DEFAULT_SECONDARY;
  const isDark = mode === "dark";

  if (isDark) {
    return {
      mode,
      bg: "#1A1410",
      surface: "#2A2118",
      card: "#2A2118",
      cardBorder: "#3D3028",
      text: "#F5EDE4",
      textMuted: "#B8A99A",
      textSubtle: "#8A7B6C",
      textOnDark: "#FFFFFF",
      heroBg: secondary,
      productImageBg: "#3D3028",
      tabUnderline: accent,
      tabInactive: "#8A7B6C",
      accent,
      secondary,
      ctaBg: secondary,
      ctaText: "#FFFFFF",
      fabBg: secondary,
      fabText: "#FFFFFF",
      overlay: "rgba(0,0,0,0.55)",
      onboardingBg: `linear-gradient(145deg, ${secondary} 0%, #1A1410 100%)`,
      inputBg: "#352618",
      inputBorder: "#4A3828",
      chipBg: "#352618",
      chipText: "#B8A99A",
      chipActiveBg: accent,
      chipActiveText: "#FFFFFF",
      emptyBg: "#352618",
      divider: "#4A3828",
      inactiveIcon: "#6B5D4F",
      badgeBg: "#EF4444",
      closedBannerBg: "rgba(251,191,36,0.12)",
      closedBannerText: "#FCD34D",
      closedBannerBorder: "rgba(251,191,36,0.3)",
      errorText: "#F87171",
      sheetShadow: "0 -12px 40px rgba(0,0,0,0.35)",
    };
  }

  return {
    mode,
    bg: "#F5F5F5",
    surface: "#FFFFFF",
    card: "#FFFFFF",
    cardBorder: "#E8DFD4",
    text: secondary,
    textMuted: "#7A6B5C",
    textSubtle: "#A89888",
    textOnDark: "#FFFFFF",
    heroBg: accent,
    productImageBg: "#E8D5C4",
    tabUnderline: secondary,
    tabInactive: "#A89888",
    accent,
    secondary,
    ctaBg: secondary,
    ctaText: "#FFFFFF",
    fabBg: secondary,
    fabText: "#FFFFFF",
    overlay: "rgba(74,60,49,0.35)",
    onboardingBg: accent,
    inputBg: "#F5EDE3",
    inputBorder: "#E8DFD4",
    chipBg: "#F5EDE3",
    chipText: "#7A6B5C",
    chipActiveBg: accent,
    chipActiveText: "#FFFFFF",
    emptyBg: "#F5EDE3",
    divider: "#E8DFD4",
    inactiveIcon: "#C4B5A5",
    badgeBg: "#EF4444",
    closedBannerBg: "#FEF3C7",
    closedBannerText: "#92400E",
    closedBannerBorder: "#FDE68A",
    errorText: "#DC2626",
    sheetShadow: "0 -12px 40px rgba(74,60,49,0.12)",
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
