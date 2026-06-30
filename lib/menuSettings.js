import { ensureUniqueSectionIds } from "./sectionIds.js";
import { deriveFromPrimary, expandHex } from "./safrahPalette.js";
import { getTemplateEntry } from "../templates/registry";
import { readStoredAssetRef } from "./api/assetUrl.js";
import { normalizeDeliverySettings } from "./menu/deliveryZones.js";
import { normalizeFulfillmentMethods } from "./menu/fulfillmentOptions.js";
import { normalizeMenuLanguages } from "./menu/languages.js";

/**
 * Generic, template-agnostic defaults. Anything specific to a particular
 * template (palette, hero copy, etc.) lives in its registry entry's
 * `defaultSettings`, and is merged in via `mergeWithTemplateDefaults()`.
 */
const DEFAULTS = {
  schemaVersion: 1,
  /** Display currency for guests (checkout, cart, WhatsApp). */
  currency: "IQD",
  googleMapLink: "",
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
  layoutMode: "horizontalrails",
  categoryMode: "tabs",
  bottomNav: {
    enabled: false,
    style: "floating",
    items: [
      { id: "home", label: "الرئيسية", target: "hero", enabled: true },
      { id: "featured", label: "الأكثر طلبًا", target: "featureditems", enabled: true },
      { id: "categories", label: "القائمة", target: "categories", enabled: true },
      { id: "footer", label: "المزيد", target: "footer", enabled: true },
    ],
  },
  showImages: true,
  accepting_orders: true,
  order_payment_timing: "before_kitchen",
  voiceMenuInputEnabled: false,
  spacing: "normal",
  sections: [
    { id: "hero", type: "hero", enabled: true },
    { id: "categories", type: "categories", enabled: true },
    { id: "footer", type: "footer", enabled: true },
  ],
  pages: [],
  delivery: {
    enabled: false,
    governorateIds: [],
    defaultPricing: {
      feeType: "fixed",
      baseFee: 0,
      minOrder: null,
      freeDeliveryThreshold: null,
      estimatedMinutes: null,
    },
    zones: [],
  },
  fulfillment_methods: {
    counter_pickup: true,
    delivery: false,
    table_service: false,
  },
  /** Per-template opaque bag — shape is owned by each template's registry entry. */
  extras: {},
  /** Guest-facing language configuration */
  languages: {
    enabled: ["ar"],
    default: "ar",
    primary: "ar",
    showSwitcher: true,
  },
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

  const types = new Set(out.map((s) => s.type));
  for (const s of DEFAULTS.sections) {
    if (!types.has(s.type)) out.push({ ...s });
  }

  return ensureUniqueSectionIds(out);
}

function normalizeBottomNav(input) {
  const raw = input && typeof input === "object" ? input : {};
  const enabled = asBool(raw.enabled, DEFAULTS.bottomNav.enabled);
  const style = pick(raw.style, ["floating", "docked", "minimal", "editorial"], DEFAULTS.bottomNav.style);
  const rawItems = Array.isArray(raw.items) ? raw.items : DEFAULTS.bottomNav.items;
  const items = rawItems
    .map((it, idx) => {
      const obj = it && typeof it === "object" ? it : {};
      const id = String(obj.id || `item-${idx + 1}`).trim().toLowerCase();
      const label = String(obj.label || "").trim() || `عنصر ${idx + 1}`;
      const target = String(obj.target || "").trim().toLowerCase() || "hero";
      const itemEnabled = asBool(obj.enabled, true);
      if (!id) return null;
      return { id, label, target, enabled: itemEnabled };
    })
    .filter(Boolean)
    .slice(0, 6);
  if (items.length === 0) {
    return {
      enabled,
      style,
      items: [...DEFAULTS.bottomNav.items],
    };
  }
  return { enabled, style, items };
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

/** normalizeMenuSettings fallback when pages are missing — not a real app nav config. */
function isStubHomePages(pages) {
  return (
    Array.isArray(pages) &&
    pages.length === 1 &&
    String(pages[0]?.id || "").toLowerCase() === "home"
  );
}

/**
 * Prefer template multi-page nav when saved settings only contain the generic
 * single-home stub from normalizeMenuSettings.
 */
function mergePages(templatePages, userPages) {
  const tpl = Array.isArray(templatePages) ? templatePages : [];
  const usr = Array.isArray(userPages) ? userPages : [];
  if (usr.length === 0) return tpl.length ? tpl : usr;
  if (isStubHomePages(usr) && tpl.length > 1) return tpl;
  return usr;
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
  const pages = mergePages(tplDefaults.pages, user.pages);
  return {
    ...tplDefaults,
    ...user,
    extras,
    pages,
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
  const radius = pick(settings.radius, ["none", "sm", "md", "lg", "xl", "2xl"], DEFAULTS.radius);
  const layoutMode = pick(
    settings.layoutMode,
    ["list", "grid", "cardscompact", "appfeed", "horizontalrails"],
    DEFAULTS.layoutMode,
  );
  const layoutFallback = layoutMode === "list" ? "list" : "grid";
  const layout = pick(settings.layout, ["list", "grid"], layoutFallback);
  const categoryMode = pick(
    settings.categoryMode,
    ["tabs", "allonly", "nested", "tabswithall"],
    DEFAULTS.categoryMode,
  );
  const spacing = pick(settings.spacing, ["compact", "normal", "spacious"], DEFAULTS.spacing);
  const showImages = asBool(settings.showImages, DEFAULTS.showImages);
  const accepting_orders = asBool(settings.accepting_orders, DEFAULTS.accepting_orders);
  const order_payment_timing = pick(
    settings.order_payment_timing,
    ["before_kitchen", "after_ready"],
    DEFAULTS.order_payment_timing,
  );
  const voiceMenuInputEnabled = asBool(settings.voiceMenuInputEnabled, DEFAULTS.voiceMenuInputEnabled);
  const sections = normalizeSections(settings.sections);
  let pages = Array.isArray(settings.pages) ? settings.pages.map(p => ({
    ...p,
    meta: {
      type: p.meta?.type || p.type || "standard",
      icon: p.meta?.icon || p.icon || "",
      navigation: p.meta?.navigation ?? p.navigation ?? true,
      visibility: p.meta?.visibility || p.visibility || "public",
      navigationOrder: p.meta?.navigationOrder ?? p.navigationOrder ?? 0,
      navigationLabel: p.meta?.navigationLabel || p.navigationLabel || p.name || ""
    }
  })) : null;
  if (!pages || pages.length === 0) {
    pages = [
      {
        id: "home",
        name: "Home",
        meta: {
          type: "standard",
          icon: "",
          navigation: true,
          visibility: "public",
          navigationOrder: 0,
          navigationLabel: "Home"
        },
        sections: sections,
      }
    ];
  }
  const bottomNav = normalizeBottomNav(settings.bottomNav);
  
  const experienceNavigation = settings.experienceNavigation && typeof settings.experienceNavigation === "object"
    ? {
        ...settings.experienceNavigation,
        type: ["bottom-nav", "tabs", "sidebar", "floating-dock", "hidden"].includes(settings.experienceNavigation.type)
          ? settings.experienceNavigation.type
          : "bottom-nav",
      }
    : { type: "bottom-nav" };

  const layoutEngine = settings.layoutEngine && typeof settings.layoutEngine === "object"
    ? {
        ...settings.layoutEngine,
        type: ["feed", "magazine", "bento", "marketplace", "story", "app"].includes(settings.layoutEngine.type)
          ? settings.layoutEngine.type
          : "feed",
      }
    : { type: "feed" };

  const accentRaw = settings.accentColor != null ? String(settings.accentColor).trim() : "";
  const accentColor = accentRaw && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(accentRaw) ? accentRaw : "";
  const secondaryRaw = settings.secondaryColor != null ? String(settings.secondaryColor).trim() : "";
  const secondaryColor = secondaryRaw && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(secondaryRaw) ? secondaryRaw : "";
  const googleMapLink = typeof settings.googleMapLink === "string" ? settings.googleMapLink.trim() : "";
  const extras = settings.extras && typeof settings.extras === "object" ? { ...settings.extras } : {};
  const delivery = normalizeDeliverySettings(settings.delivery ?? DEFAULTS.delivery);
  const fulfillment_methods = normalizeFulfillmentMethods(settings.fulfillment_methods, {
    deliveryEnabled: delivery.enabled,
  });
  const languages = normalizeMenuLanguages(settings.languages ?? DEFAULTS.languages);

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
    layoutMode,
    categoryMode,
    bottomNav,
    spacing,
    showImages,
    accepting_orders,
    order_payment_timing,
    experienceNavigation,
    layoutEngine,
    voiceMenuInputEnabled,
    sections,
    pages,
    delivery,
    fulfillment_methods,
    languages,
    accentColor,
    secondaryColor,
    extras,
    googleMapLink,
    logo: readStoredAssetRef(settings.logo),
    cover: readStoredAssetRef(settings.cover),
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
    settings.radius === "none"
      ? "0px"
      : settings.radius === "sm"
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
