/**
 * Sufrah dynamic palette — derive secondary + accent from a single primary brand color.
 *
 * @example
 * deriveFromPrimary("#FF7A00")
 * // → { primary: "#ff7a00", secondary: "#14110e", accent: "#ffc46a" }
 */

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

/** @param {string} hex */
export function expandHex(hex) {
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

/** @param {string} hex */
export function hexToRgb(hex) {
  const h = expandHex(hex);
  if (!h) return null;
  const n = parseInt(h.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** @param {{ r: number; g: number; b: number }} rgb */
export function rgbToHex(rgb) {
  const to = (x) => clamp(Math.round(x), 0, 255);
  const n = (to(rgb.r) << 16) | (to(rgb.g) << 8) | to(rgb.b);
  return `#${n.toString(16).padStart(6, "0")}`;
}

/** @param {{ r: number; g: number; b: number }} rgb */
export function rgbToHsl(rgb) {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  let s = 0;

  if (d > 1e-6) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      default:
        h = ((r - g) / d + 4) / 6;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

/** @param {{ h: number; s: number; l: number }} hsl */
export function hslToRgb(hsl) {
  let { h, s, l } = hsl;
  h = ((h % 360) + 360) % 360;
  s = clamp(s, 0, 100) / 100;
  l = clamp(l, 0, 100) / 100;

  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hk = h / 360;

  const tR = hk + 1 / 3;
  const tG = hk;
  const tB = hk - 1 / 3;

  const norm = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };

  return {
    r: Math.round(norm(tR) * 255),
    g: Math.round(norm(tG) * 255),
    b: Math.round(norm(tB) * 255),
  };
}

/**
 * Builds a cohesive palette from one primary hex.
 * - secondary: dark surface tint (backgrounds on dark templates)
 * - accent: shifted hue, higher lightness (hover, glow, highlights)
 * @param {string} primaryHex
 */
export function deriveFromPrimary(primaryHex) {
  const primary = expandHex(primaryHex) || "#6366f1";
  const rgb = hexToRgb(primary);
  if (!rgb) {
    return {
      primary: "#6366f1",
      secondary: "#12131a",
      accent: "#a5b4fc",
    };
  }

  const { h, s, l } = rgbToHsl(rgb);

  // Deep UI surface (street, space dark canvas)
  const secS = clamp(s * 0.42 + 6, 10, 42);
  const secL = clamp(7 + s * 0.02, 6, 12);
  const secondary = rgbToHex(hslToRgb({ h, s: secS, l: secL }));

  // Companion accent: split-complement-ish for readable glow on dark UIs
  const accH = (h + 34) % 360;
  const accS = clamp(s + 18, 48, 92);
  const accL = clamp(l + 22, 58, 82);
  const accent = rgbToHex(hslToRgb({ h: accH, s: accS, l: accL }));

  return { primary, secondary, accent };
}
