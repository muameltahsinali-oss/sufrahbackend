/** @typedef {"script" | "sans" | "cairo" | "display" | "naskh"} MoodyDisplayFont */

export const VALID_DISPLAY_FONTS = ["script", "sans", "cairo", "display", "naskh"];

const DISPLAY_FONT_STYLES = {
  /** Amiri — elegant Arabic calligraphic feel for restaurant names */
  script: {
    fontFamily: "var(--font-amiri-ar), 'Amiri', 'Noto Naskh Arabic', serif",
    fontWeight: 700,
    lineHeight: 1.35,
  },
  /** IBM Plex Sans Arabic — clean body-style name */
  sans: {
    fontFamily: "var(--font-body-ar), 'IBM Plex Sans Arabic', sans-serif",
    fontWeight: 600,
    lineHeight: 1.4,
  },
  /** Cairo — bold modern headline */
  cairo: {
    fontFamily: "var(--font-headline-ar), 'Cairo', sans-serif",
    fontWeight: 800,
    lineHeight: 1.3,
  },
  /** El Messiri — premium display serif */
  display: {
    fontFamily: "var(--font-el-messiri-ar), 'El Messiri', serif",
    fontWeight: 700,
    lineHeight: 1.35,
  },
  /** Noto Naskh Arabic — classic readable naskh */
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
  const key = VALID_DISPLAY_FONTS.includes(displayFont) ? displayFont : "script";
  return DISPLAY_FONT_STYLES[key];
}

/**
 * Maps editor fontFamily tokens to Arabic-first stacks for the template body.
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
