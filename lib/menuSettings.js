import { ensureUniqueSectionIds } from "./sectionIds.js";
import { deriveFromPrimary, expandHex } from "./safrahPalette.js";
import { getTemplateEntry } from "../templates/registry";

/**
 * Generic, template-agnostic defaults. Anything specific to a particular
 * template (palette, hero copy, etc.) lives in its registry entry's
 * `defaultSettings`, and is merged in via `mergeWithTemplateDefaults()`.
 */
const DEFAULTS = {
  schemaVersion: 1,
  /** Display currency for guests (checkout, cart, WhatsApp). */
  currency: "IQD",
  primaryColor: "#111827",
  /** Optional; when empty, derived from primary. */
  secondaryColor: "",
  accentColor: "",
  colorScheme: "light",
  motion: "on",
  templateTransition: "fade",
  sectionHighlight: true,
  animationSpeed: "normal",
  fontFamily: "system",
  radius: "xl",
  layout: "grid",
  showImages: true,
  voiceMenuInputEnabled: false,
  spacing: "normal",
  sections: [
    { id: "hero", type: "hero", enabled: true },
    { id: "banner", type: "banner", enabled: false, props: { title: "Special offer", subtitle: "Limited time only", ctaLabel: "Order now", ctaHref: "#" } },
    { id: "featured", type: "featuredItems", enabled: false, props: { title: "Featured", itemIds: [], maxItems: 6 } },
    { id: "categories", type: "categories", enabled: true },
    { id: "footer", type: "footer", enabled: true },
  ],
  /** Per-template opaque bag — shape is owned by each template's registry entry. */
  extras: {},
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
    const labelRaw = typeof raw.label === "string" ? raw.label.trim() : "";
    const next = { id, type, enabled };
    if (props) next.props = props;
    if (labelRaw) next.label = labelRaw;
    out.push(next);
  }

  // Collapse placeholder featuredItems duplicates produced by the legacy
  // case-mismatched DEFAULTS check (camelCase 'featuredItems' vs lowercase
  // 'featureditems'). Only untouched placeholder rows are deduped — anything
  // the user customized (label, picked items, enabled, custom title) is kept.
  const isFeaturedPlaceholder = (sec) =>
    sec.type === "featureditems" &&
    sec.enabled === false &&
    !sec.label &&
    (!sec.props || (
      (!Array.isArray(sec.props.itemIds) || sec.props.itemIds.length === 0) &&
      (sec.props.title === "Featured" || sec.props.title == null) &&
      (sec.props.maxItems == null || Number(sec.props.maxItems) === 6)
    ));

  let firstFeaturedPlaceholderSeen = false;
  const deduped = [];
  for (const sec of out) {
    if (isFeaturedPlaceholder(sec)) {
      if (firstFeaturedPlaceholderSeen) continue;
      firstFeaturedPlaceholderSeen = true;
    }
    deduped.push(sec);
  }

  // Case-insensitive comparison: DEFAULTS uses canonical casing
  // (e.g. 'featuredItems') while existing rows are stored lowercased.
  const types = new Set(deduped.map((s) => s.type.toLowerCase()));
  for (const s of DEFAULTS.sections) {
    if (!types.has(s.type.toLowerCase())) deduped.push({ ...s });
  }

  return ensureUniqueSectionIds(deduped);
}

/**
 * Deep-merge utility for the `extras` bag (one level deep is enough — extras
 * are flat key/value by design).
 */
function mergeExtras(base, override) {
  const a = base && typeof base === "object" ? base : {};
  const b = override && typeof override === "object" ? override : {};
  return { ...a, ...b };
}

/**
 * Merge a template's `defaultSettings` (from its registry entry) underneath
 * the user-provided settings. The user's saved values always win — this only
 * fills in missing keys for new templates that ship with their own palette /
 * extras.
 *
 * @param {string|null|undefined} templateId
 * @param {Object} settings
 */
export function mergeWithTemplateDefaults(templateId, settings) {
  const entry = getTemplateEntry(templateId);
  const tplDefaults =
    entry?.defaultSettings && typeof entry.defaultSettings === "object"
      ? entry.defaultSettings
      : {};
  const user = settings && typeof settings === "object" ? settings : {};
  const extras = mergeExtras(tplDefaults.extras, user.extras);
  return {
    ...tplDefaults,
    ...user,
    extras,
  };
}

export function normalizeMenuSettings(raw) {
  const settings = raw && typeof raw === "object" ? raw : {};

  const schemaVersion = Number(settings.schemaVersion) === 1 ? 1 : 1;
  const currency = pick(settings.currency, ["IQD"], DEFAULTS.currency);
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
  const voiceMenuInputEnabled = asBool(settings.voiceMenuInputEnabled, DEFAULTS.voiceMenuInputEnabled);
  const sections = normalizeSections(settings.sections);
  const accentRaw = settings.accentColor != null ? String(settings.accentColor).trim() : "";
  const accentColor = accentRaw && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(accentRaw) ? accentRaw : "";
  const secondaryRaw = settings.secondaryColor != null ? String(settings.secondaryColor).trim() : "";
  const secondaryColor = secondaryRaw && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(secondaryRaw) ? secondaryRaw : "";
  const extras = settings.extras && typeof settings.extras === "object" ? { ...settings.extras } : {};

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
    voiceMenuInputEnabled,
    sections,
    accentColor,
    secondaryColor,
    extras,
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
            : "18px";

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
    /** Aliases used by neon / futuristic UI. */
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
