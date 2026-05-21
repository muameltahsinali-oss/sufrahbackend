/**
 * Central loader bank — metadata + defaults per template.
 * Visual implementations live in ./views/*.jsx
 */

/** @typedef {'viewport' | 'template'} LoaderMount */
/** @typedef {'snappy' | 'smooth' | 'slow'} PageLoaderSpeed */
/** @typedef {'default' | 'minimal' | 'bold'} PageLoaderVariant */
/** @typedef {'always' | 'first-visit' | 'route-change'} PageLoaderTrigger */
/** @typedef {'auto' | 'custom'} PageLoaderColorMode */
/** @typedef {'soft' | 'chime'} PageLoaderSoundStyle */

/**
 * @typedef {Object} LoaderBankEntry
 * @property {string} id
 * @property {LoaderMount} mount
 * @property {string} labelKey
 * @property {string} descKey
 * @property {string[]} [tags]
 */

/** @type {LoaderBankEntry[]} */
export const LOADER_BANK = [
  {
    id: "fade-brand",
    mount: "viewport",
    labelKey: "loader.bank.fadeBrand.name",
    descKey: "loader.bank.fadeBrand.desc",
    tags: ["minimal", "clean"],
  },
  {
    id: "bakery-dust",
    mount: "viewport",
    labelKey: "loader.bank.bakeryDust.name",
    descKey: "loader.bank.bakeryDust.desc",
    tags: ["pastel", "sweet"],
  },
  {
    id: "pizza-assemble",
    mount: "viewport",
    labelKey: "loader.bank.pizzaAssemble.name",
    descKey: "loader.bank.pizzaAssemble.desc",
    tags: ["premium", "warm"],
  },
  {
    id: "neon-scan",
    mount: "viewport",
    labelKey: "loader.bank.neonScan.name",
    descKey: "loader.bank.neonScan.desc",
    tags: ["neon", "creative"],
  },
  {
    id: "grill-embers",
    mount: "viewport",
    labelKey: "loader.bank.grillEmbers.name",
    descKey: "loader.bank.grillEmbers.desc",
    tags: ["warm", "dark"],
  },
  {
    id: "pizza-steam",
    mount: "viewport",
    labelKey: "loader.bank.pizzaSteam.name",
    descKey: "loader.bank.pizzaSteam.desc",
    tags: ["rustic", "warm"],
  },
  {
    id: "kids-confetti",
    mount: "viewport",
    labelKey: "loader.bank.kidsConfetti.name",
    descKey: "loader.bank.kidsConfetti.desc",
    tags: ["playful", "pastel"],
  },
  {
    id: "fine-line",
    mount: "viewport",
    labelKey: "loader.bank.fineLine.name",
    descKey: "loader.bank.fineLine.desc",
    tags: ["minimal", "editorial"],
  },
  {
    id: "dish-reveal",
    mount: "viewport",
    labelKey: "loader.bank.dishReveal.name",
    descKey: "loader.bank.dishReveal.desc",
    tags: ["premium", "reveal"],
  },
  {
    id: "cutlery-tools",
    mount: "viewport",
    labelKey: "loader.bank.cutleryTools.name",
    descKey: "loader.bank.cutleryTools.desc",
    tags: ["clean", "warm"],
  },
  {
    id: "pan",
    mount: "viewport",
    labelKey: "loader.bank.pan.name",
    descKey: "loader.bank.pan.desc",
    tags: ["playful", "warm"],
  },
  {
    id: "coffee",
    mount: "viewport",
    labelKey: "loader.bank.coffee.name",
    descKey: "loader.bank.coffee.desc",
    tags: ["warm", "playful"],
  },
  {
    id: "cloche",
    mount: "viewport",
    labelKey: "loader.bank.cloche.name",
    descKey: "loader.bank.cloche.desc",
    tags: ["premium", "reveal"],
  },
];

const BANK_BY_ID = Object.fromEntries(LOADER_BANK.map((e) => [e.id, e]));

/** Default loader id when none merged from registry */
export const DEFAULT_LOADER_BY_TEMPLATE = {
  universal: "fade-brand",
  "cafe-modern": "fade-brand",
  "fast-food": "fade-brand",
  "fast-food-modern": "fade-brand",
  "clay-reveal": "cloche",
  "dish-editorial": "fine-line",
  "pizza-italian": "pizza-steam",
  bakery: "bakery-dust",
  "kids-family": "kids-confetti",
  "steakhouse-grill": "grill-embers",
  "fine-dining": "pizza-assemble",
  "luxury-elite": "pizza-assemble",
  futuristic: "neon-scan",
  "paper-flip-lite": "fine-line",
};

export function getLoaderEntry(id) {
  return BANK_BY_ID[String(id || "").trim()] || BANK_BY_ID["fade-brand"];
}

/**
 * Duration ms for overlay (not counting optional exit fade)
 * @param {PageLoaderSpeed} speed
 */
export function pageLoaderDurationMs(speed) {
  const s = String(speed || "smooth").toLowerCase();
  if (s === "snappy") return 720;
  if (s === "slow") return 1600;
  return 1100;
}

/**
 * Merge normalized `pageLoader` onto extras (for callers that want a filled bag).
 * @param {object} extras
 * @param {string} templateId
 */
export function normalizePageLoader(extras, templateId) {
  const base = extras && typeof extras === "object" ? { ...extras } : {};
  const r = resolvePageLoader(base, templateId);
  return {
    ...base,
    pageLoader: {
      id: r.id,
      speed: r.speed,
      enabled: r.enabled,
      durationMs: r.durationMs,
      intensity: r.intensity,
      variant: r.variant,
      trigger: r.trigger,
      frequencyCapSec: r.frequencyCapSec,
      colorMode: r.colorMode,
      customColor: r.customColor,
      showLogo: r.showLogo,
      text: r.text,
      sound: r.sound,
      soundStyle: r.soundStyle,
    },
  };
}

/**
 * @param {object} extras
 * @param {string} templateId
 * @returns {{
 * id: string,
 * speed: PageLoaderSpeed,
 * enabled: boolean,
 * mount: LoaderMount,
 * durationMs: number,
 * intensity: number,
 * variant: PageLoaderVariant,
 * trigger: PageLoaderTrigger,
 * frequencyCapSec: number,
 * colorMode: PageLoaderColorMode,
 * customColor: string | null,
 * showLogo: boolean,
 * text: string,
 * sound: boolean,
 * soundStyle: PageLoaderSoundStyle
 * }}
 */
export function resolvePageLoader(extras, templateId) {
  const tpl = String(templateId || "").toLowerCase();
  const fallbackId = DEFAULT_LOADER_BY_TEMPLATE[tpl] || "fade-brand";
  const bag = extras && typeof extras === "object" ? extras : {};
  const pl =
    bag.pageLoader && typeof bag.pageLoader === "object"
      ? bag.pageLoader
      : {};

  let id = String(pl.id || "").trim();
  if (id === "luxury-curtain" || id === "dot-lottie-premium") {
    id = "pizza-assemble";
  }
  if (!id || !BANK_BY_ID[id]) {
    id = fallbackId;
  }

  const entry = getLoaderEntry(id);

  let speedRaw = pl.speed;
  if (
    (speedRaw === undefined || speedRaw === null || speedRaw === "") &&
    tpl === "clay-reveal" &&
    bag.revealSpeed
  ) {
    speedRaw = bag.revealSpeed;
  }
  const speedStr = String(speedRaw || "smooth").toLowerCase();
  const speed =
    speedStr === "snappy" || speedStr === "slow" || speedStr === "smooth" ? speedStr : "smooth";
  const fallbackDurationMs = pageLoaderDurationMs(speed);

  const customDurationRaw = Number(pl.durationMs);
  const customDurationValid = Number.isFinite(customDurationRaw) && customDurationRaw > 0;
  const durationMs = customDurationValid
    ? Math.round(Math.min(2600, Math.max(450, customDurationRaw)))
    : fallbackDurationMs;

  const intensityRaw = Number(pl.intensity);
  const intensity = Number.isFinite(intensityRaw)
    ? Math.min(1, Math.max(0.25, intensityRaw))
    : 0.65;

  const variantRaw = String(pl.variant || "default").toLowerCase();
  const variant =
    variantRaw === "minimal" || variantRaw === "bold" || variantRaw === "default"
      ? variantRaw
      : "default";
  // Trigger is fixed to "always" globally (editor control removed).
  const trigger = "always";

  // Cooldown is disabled globally so loaders can run on every refresh/return.
  const frequencyCapSec = 0;
  const colorModeRaw = String(pl.colorMode || "auto").toLowerCase();
  const colorMode = colorModeRaw === "custom" ? "custom" : "auto";
  const customColorRaw = String(pl.customColor || "").trim();
  const customColor = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(customColorRaw)
    ? customColorRaw
    : null;
  const showLogo = Boolean(pl.showLogo);
  const text = typeof pl.text === "string" ? pl.text.trim().slice(0, 64) : "";
  const sound = Boolean(pl.sound);
  const soundStyleRaw = String(pl.soundStyle || "soft").toLowerCase();
  const soundStyle = soundStyleRaw === "chime" ? "chime" : "soft";

  let enabled;
  if (typeof pl.enabled === "boolean") {
    enabled = pl.enabled;
  } else if (tpl === "clay-reveal") {
    const revealStyleRaw = String(bag.revealStyle || "cloche").toLowerCase();
    const revealLegacyOff = revealStyleRaw === "off";
    const heroLegacy = bag.heroReveal !== undefined ? Boolean(bag.heroReveal) : true;
    enabled = heroLegacy && !revealLegacyOff;
  } else {
    enabled = true;
  }

  return {
    id: entry.id,
    speed,
    enabled,
    mount: entry.mount,
    durationMs,
    intensity,
    variant,
    trigger,
    frequencyCapSec,
    colorMode,
    customColor,
    showLogo,
    text,
    sound,
    soundStyle,
  };
}
