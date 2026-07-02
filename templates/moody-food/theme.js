"use client";

import { useCallback, useState } from "react";

/** @typedef {"dark" | "light"} AppearanceMode */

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

function relativeLuminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

/** Foreground on primary-filled surfaces (nav pill, CTA buttons). */
function resolveOnAccentColor(primaryColor, secondaryColor) {
  const secondary = normalizeHex(secondaryColor);
  if (secondary) return secondary;
  return relativeLuminance(primaryColor) < 0.45 ? "#FFFFFF" : "#1A1A1A";
}

/** Accent-colored icons/text on neutral surfaces — visible when primary is dark. */
function resolveAccentForeground(primaryColor, secondaryColor) {
  const primary = normalizeHex(primaryColor) || "#ffb38e";
  const secondary = normalizeHex(secondaryColor);
  if (relativeLuminance(primary) < 0.45) return secondary || "#FFFFFF";
  return primary;
}

function hexToRgba(hex, alpha) {
  const raw = String(hex || "#FFB38E").replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return `rgba(255, 179, 142, ${alpha})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * @param {AppearanceMode} mode
 * @param {string} [primaryColor]
 * @param {string} [secondaryColor]
 */
export function resolveMoodyTheme(mode, primaryColor = "#FFB38E", secondaryColor = "") {
  const accent = primaryColor;
  const onAccent = resolveOnAccentColor(accent, secondaryColor);
  const accentFg = resolveAccentForeground(accent, secondaryColor);
  const isDark = mode === "dark";
  const glowAccent = hexToRgba(accent, 0.45);
  const accentRing = hexToRgba(accent, 0.3);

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
      navBg: "rgba(26,26,26,0.92)",
      navBorder: "#333333",
      navPillBg: "rgba(37,37,37,0.88)",
      searchBg: "#FFFFFF",
      searchText: "#1A1A1A",
      searchPlaceholder: "#9CA3AF",
      inputBg: "#333333",
      inputBorder: "#444444",
      accent,
      accentFg,
      glowAccent,
      accentRing,
      ctaText: onAccent,
      onAccent,
      overlay: "rgba(0,0,0,0.6)",
      gradientOverlay: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)",
      heroBlur: "rgba(26,26,26,0.72)",
      emptyBg: "#333333",
      divider: "#3A3A3A",
      inactiveIcon: "#6B7280",
      badgeBg: "rgba(255,255,255,0.12)",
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
    navBg: "rgba(255,255,255,0.92)",
    navBorder: "#E5E7EB",
    navPillBg: "rgba(255,255,255,0.92)",
    searchBg: "#FFFFFF",
    searchText: "#1A1A1A",
    searchPlaceholder: "#9CA3AF",
    inputBg: "#F3F4F6",
    inputBorder: "#E5E7EB",
    accent,
    accentFg,
    glowAccent,
    accentRing,
    ctaText: onAccent,
    onAccent,
    overlay: "rgba(0,0,0,0.4)",
    gradientOverlay: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)",
    heroBlur: "rgba(249,249,249,0.85)",
    emptyBg: "#F3F4F6",
    divider: "#E5E7EB",
    inactiveIcon: "#D1D5DB",
    badgeBg: "rgba(255,255,255,0.2)",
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
