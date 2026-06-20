import { normalizeMenuSettings, resolveThemeColors } from "../../lib/menuSettings";

function expandHex(color) {
  const raw = String(color || "").trim();
  if (!raw.startsWith("#")) return raw;
  if (raw.length === 4) {
    return `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}`;
  }
  return raw;
}

function hexToRgba(hex, alpha) {
  const full = expandHex(hex).replace("#", "");
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return `rgba(0, 160, 130, ${alpha})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function contrastText(hex) {
  const full = expandHex(hex).replace("#", "");
  const n = parseInt(full, 16);
  if (!Number.isFinite(n)) return "#FFFFFF";
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 158 ? "#111315" : "#FFFFFF";
}

const DARK_TEMPLATES = new Set(["moody-food"]);

/**
 * Build checkout popup palette from menu settings (primary / accent / template tone).
 * @param {object|null|undefined} settings
 * @param {string|null|undefined} templateId
 */
export function resolveCheckoutTheme(settings, templateId) {
  const normalized = normalizeMenuSettings(settings);
  const colors = resolveThemeColors(normalized);
  const primary = colors.primary;
  const accent = colors.accent || primary;
  const extras = normalized.extras && typeof normalized.extras === "object" ? normalized.extras : {};
  const prefersDark =
    extras.appearanceMode === "dark" || DARK_TEMPLATES.has(String(templateId || "").trim());

  if (prefersDark) {
    return {
      mode: "dark",
      primary,
      accent,
      onPrimary: contrastText(primary),
      bg: "#1A1A1A",
      surface: "#252525",
      surfaceMuted: "#2D2D2D",
      border: "#3A3A3A",
      text: "#FFFFFF",
      textMuted: "#A3A3A3",
      textSubtle: "#737373",
      inputBg: "#333333",
      overlay: "rgba(0,0,0,0.65)",
      primarySoft: hexToRgba(primary, 0.16),
      primaryGlow: hexToRgba(primary, 0.35),
      successBg: hexToRgba(primary, 0.12),
    };
  }

  return {
    mode: "light",
    primary,
    accent,
    onPrimary: contrastText(primary),
    bg: "#F7F7F4",
    surface: "#FFFFFF",
    surfaceMuted: "#F3F4F6",
    border: "#E5E7EB",
    text: "#111315",
    textMuted: "#6D7281",
    textSubtle: "#9CA3AF",
    inputBg: "#FFFFFF",
    overlay: "rgba(17,19,21,0.45)",
    primarySoft: hexToRgba(primary, 0.1),
    primaryGlow: hexToRgba(primary, 0.22),
    successBg: hexToRgba(primary, 0.08),
  };
}
