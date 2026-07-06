/** @typedef {"script" | "sans" | "cairo" | "display" | "naskh"} HudooDisplayFont */

export const VALID_DISPLAY_FONTS = ["script", "sans", "cairo", "display", "naskh"];

const DISPLAY_FONT_STYLES = {
  script: {
    fontFamily: "var(--font-amiri-ar), 'Amiri', 'Noto Naskh Arabic', serif",
    fontWeight: 700,
    lineHeight: 1.35,
  },
  sans: {
    fontFamily: "var(--font-body-ar), 'IBM Plex Sans Arabic', sans-serif",
    fontWeight: 600,
    lineHeight: 1.4,
  },
  cairo: {
    fontFamily: "var(--font-headline-ar), 'Cairo', sans-serif",
    fontWeight: 800,
    lineHeight: 1.3,
  },
  display: {
    fontFamily: "var(--font-el-messiri-ar), 'El Messiri', serif",
    fontWeight: 700,
    lineHeight: 1.35,
  },
  naskh: {
    fontFamily: "var(--font-naskh-ar), 'Noto Naskh Arabic', serif",
    fontWeight: 600,
    lineHeight: 1.45,
  },
};

/**
 * @param {string|undefined|null} displayFont
 * @returns {import("react").CSSProperties}
 */
export function resolveDisplayFontStyle(displayFont) {
  const key = VALID_DISPLAY_FONTS.includes(displayFont) ? displayFont : "sans";
  return DISPLAY_FONT_STYLES[key];
}

/**
 * @param {string|undefined|null} fontFamily
 */
export function resolveBodyFont(fontFamily) {
  switch (fontFamily) {
    case "serif":
      return "var(--font-naskh-ar), 'Noto Naskh Arabic', serif";
    case "inter":
      return "var(--font-body-ar), 'IBM Plex Sans Arabic', sans-serif";
    case "mono":
      return "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, monospace";
    default:
      return "var(--font-body-ar), 'IBM Plex Sans Arabic', sans-serif";
  }
}
