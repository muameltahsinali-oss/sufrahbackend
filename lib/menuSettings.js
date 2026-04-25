import { ensureUniqueSectionIds } from "./sectionIds.js";
import { deriveFromPrimary, expandHex } from "./safrahPalette.js";

const DEFAULTS = {
  schemaVersion: 1,
  /** Display currency for guests (checkout, cart, WhatsApp). */
  currency: "IQD", // IQD | USD
  primaryColor: "#111827",
  /** Optional; when empty, derived from primary. */
  secondaryColor: "",
  accentColor: "", // optional hex — e.g. yellow highlights for Street Food template
  colorScheme: "light", // light only
  motion: "on", // on | off
  templateTransition: "fade", // fade | none
  sectionHighlight: true,
  animationSpeed: "normal", // slow | normal | fast
  fontFamily: "system",
  radius: "xl", // sm | md | lg | xl | 2xl
  layout: "grid", // list | grid
  showImages: true,
  spacing: "normal", // compact | normal | spacious
  sections: [
    { id: "hero", type: "hero", enabled: true },
    { id: "banner", type: "banner", enabled: false, props: { title: "Special offer", subtitle: "Limited time only", ctaLabel: "Order now", ctaHref: "#" } },
    { id: "featured", type: "featuredItems", enabled: false, props: { title: "Featured", itemIds: [], maxItems: 6 } },
    { id: "categories", type: "categories", enabled: true },
    { id: "footer", type: "footer", enabled: true },
  ],
  /** Futuristic / Space template — hero copy (editable in visual editor) */
  spaceHeroWelcome: "Welcome aboard",
  spaceHeroBrand: "Sufrah · Space",
  spaceHeroTitleLine1: "Explore the",
  spaceHeroTitleLine2: "Menu Universe",
  /** Primary hero line; if empty, falls back to menu name on public view */
  spaceHeroLead: "",
  spaceHeroHint: "Scroll to open sectors — your menu, in orbit.",
  spaceHeroCtaLabel: "Start exploring",
  coffeePremiumHeroTitle: "Crafted Coffee House",
  coffeePremiumHeroSubtitle: "Single-origin roasts, signature drinks, and pastries.",
  popularItemIds: [],
};

function asBool(v, fallback) {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return Boolean(v);
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(s)) return true;
    if (["false", "0", "no", "off"].includes(s)) return false;
  }
  return fallback;
}

function pick(v, allowed, fallback) {
  const s = String(v || "").trim().toLowerCase();
  if (allowed.includes(s)) return s;
  return fallback;
}

function normalizeHex(color, fallback) {
  const s = String(color || "").trim();
  if (/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(s)) return s;
  return fallback;
}

function normalizeSections(input) {
  const arr = Array.isArray(input) ? input : null;
  if (!arr) return DEFAULTS.sections;

  const out = [];
  for (const raw of arr) {
    if (!raw || typeof raw !== "object") continue;
    const type = String(raw.type || "").trim().toLowerCase();
    if (!type) continue;
    const id = String(raw.id || type).trim().toLowerCase();
    const enabled = asBool(raw.enabled, true);
    const props = raw.props && typeof raw.props === "object" ? raw.props : undefined;
    out.push(props ? { id, type, enabled, props } : { id, type, enabled });
  }

  // Ensure required section types exist at least once (unless intentionally removed)
  const types = new Set(out.map((s) => s.type));
  for (const s of DEFAULTS.sections) {
    if (!types.has(s.type)) out.push({ ...s });
  }

  return ensureUniqueSectionIds(out);
}

export function normalizeMenuSettings(raw) {
  const settings = raw && typeof raw === "object" ? raw : {};

  const schemaVersion = Number(settings.schemaVersion) === 1 ? 1 : 1;
  const currency = pick(settings.currency, ["IQD", "USD"], DEFAULTS.currency);
  const primaryColor = normalizeHex(settings.primaryColor, DEFAULTS.primaryColor);
  const colorScheme = "light";
  const motion = pick(settings.motion, ["on", "off"], DEFAULTS.motion);
  const templateTransition = pick(settings.templateTransition, ["fade", "none"], DEFAULTS.templateTransition);
  const sectionHighlight = asBool(settings.sectionHighlight, DEFAULTS.sectionHighlight);
  const animationSpeed = pick(settings.animationSpeed, ["slow", "normal", "fast"], DEFAULTS.animationSpeed);
  const fontFamily = pick(settings.fontFamily, ["system", "inter", "serif", "mono"], DEFAULTS.fontFamily);
  const radius = pick(settings.radius, ["sm", "md", "lg", "xl", "2xl"], DEFAULTS.radius);
  const layout = pick(settings.layout, ["list", "grid"], DEFAULTS.layout);
  const spacing = pick(settings.spacing, ["compact", "normal", "spacious"], DEFAULTS.spacing);
  const showImages = asBool(settings.showImages, DEFAULTS.showImages);
  const sections = normalizeSections(settings.sections);
  const accentRaw = settings.accentColor != null ? String(settings.accentColor).trim() : "";
  const accentColor = accentRaw && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(accentRaw) ? accentRaw : "";
  const secondaryRaw = settings.secondaryColor != null ? String(settings.secondaryColor).trim() : "";
  const secondaryColor = secondaryRaw && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(secondaryRaw) ? secondaryRaw : "";

  return {
    ...DEFAULTS,
    ...settings,
    schemaVersion,
    currency,
    primaryColor,
    colorScheme,
    motion,
    templateTransition,
    sectionHighlight,
    animationSpeed,
    fontFamily,
    radius,
    layout,
    spacing,
    showImages,
    sections,
    accentColor,
    secondaryColor,
  };
}

/** Resolved brand colors (always includes auto-generated fallbacks). */
export function resolveThemeColors(settings) {
  const s = normalizeMenuSettings(settings);
  const derived = deriveFromPrimary(s.primaryColor);
  const sec = expandHex(s.secondaryColor);
  const acc = expandHex(s.accentColor);
  return {
    primary: expandHex(s.primaryColor) || derived.primary,
    secondary: sec || derived.secondary,
    accent: acc || derived.accent,
  };
}

export function themeStyleFromSettings(s) {
  const settings = normalizeMenuSettings(s);
  const radiusPx =
    settings.radius === "sm"
      ? "10px"
      : settings.radius === "md"
        ? "12px"
        : settings.radius === "lg"
          ? "14px"
          : settings.radius === "2xl"
            ? "22px"
            : "18px"; // xl

  const space =
    settings.spacing === "compact" ? "0.75rem" : settings.spacing === "spacious" ? "1.5rem" : "1rem";

  const font =
    settings.fontFamily === "inter"
      ? "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
      : settings.fontFamily === "serif"
        ? "ui-serif, Georgia, Cambria, Times New Roman, Times, serif"
        : settings.fontFamily === "mono"
          ? "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, monospace"
          : "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";

  const colors = resolveThemeColors(settings);
  const cssVars = {
    "--safrah-primary": colors.primary,
    "--safrah-secondary": colors.secondary,
    "--safrah-accent": colors.accent,
    /** Aliases used by Space / neon UI (same tokens, template-specific names). */
    "--safrah-neon": colors.primary,
    "--safrah-ion": colors.accent,
    "--safrah-radius": radiusPx,
    "--safrah-space": space,
  };

  return {
    cssVars,
    fontFamily: font,
    settings,
  };
}

