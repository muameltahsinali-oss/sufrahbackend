/**
 * Template editor — presets, catalogs, and option lists (shared with tests / future editor package).
 */

export const FONT_OPTIONS = [
  { id: "system", label: "System" },
  { id: "inter", label: "Inter-like" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Mono" },
];

export const RADIUS_OPTIONS = [
  { id: "sm", label: "Small" },
  { id: "md", label: "Medium" },
  { id: "lg", label: "Large" },
  { id: "xl", label: "XL" },
  { id: "2xl", label: "2XL" },
];

export const SPACING_OPTIONS = [
  { id: "compact", label: "Compact" },
  { id: "normal", label: "Normal" },
  { id: "spacious", label: "Spacious" },
];

export const LAYOUT_OPTIONS = [
  { id: "grid", label: "Grid" },
  { id: "list", label: "List" },
];

export const SECTION_CATALOG = [
  { id: "hero", type: "hero", label: "Hero" },
  { id: "banner", type: "banner", label: "Banner" },
  { id: "featured", type: "featuredItems", label: "Featured items" },
  { id: "categories", type: "categories", label: "Categories" },
  { id: "footer", type: "footer", label: "Footer" },
];

export const TEMPLATE_OPTIONS = [
  { id: "minimal", label: "Minimal" },
  { id: "modern", label: "Modern" },
  { id: "luxury", label: "Luxury" },
  { id: "street-food", label: "Street Food / Fast Bites" },
  { id: "coffee", label: "Coffee / Cozy Café" },
  { id: "coffee-premium", label: "Coffee Premium / Interactive" },
  { id: "space", label: "Futuristic / Space" },
];

export const PRESETS = [
  {
    id: "cafe",
    label: "Cafe",
    apply: () => ({
      template: "modern",
      settings: {
        primaryColor: "#8B5CF6",
        colorScheme: "light",
        fontFamily: "inter",
        radius: "xl",
        layout: "grid",
        spacing: "normal",
        showImages: true,
      },
      sections: ["hero", "banner", "featuredItems", "categories", "footer"],
      banner: { title: "Freshly brewed", subtitle: "Today’s specials", ctaLabel: "Order now", ctaHref: "#" },
    }),
  },
  {
    id: "luxury",
    label: "Luxury",
    apply: () => ({
      template: "luxury",
      settings: {
        primaryColor: "#D4AF37",
        colorScheme: "light",
        fontFamily: "serif",
        radius: "2xl",
        layout: "grid",
        spacing: "spacious",
        showImages: true,
      },
      sections: ["hero", "featuredItems", "categories", "footer"],
    }),
  },
  {
    id: "fast",
    label: "Fast Food",
    apply: () => ({
      template: "modern",
      settings: {
        primaryColor: "#EF4444",
        colorScheme: "light",
        fontFamily: "system",
        radius: "lg",
        layout: "grid",
        spacing: "compact",
        showImages: true,
      },
      sections: ["hero", "banner", "categories", "footer"],
      banner: { title: "Combo deals", subtitle: "Save more when you bundle", ctaLabel: "View deals", ctaHref: "#" },
    }),
  },
  {
    id: "street-bites",
    label: "Street Food / Fast Bites",
    apply: () => ({
      template: "street-food",
      settings: {
        primaryColor: "#E11D48",
        accentColor: "#FACC15",
        colorScheme: "light",
        fontFamily: "system",
        radius: "lg",
        layout: "grid",
        spacing: "compact",
        showImages: true,
        animationSpeed: "fast",
        motion: "on",
        streetHeroTitle: "Hot & Fresh 🔥",
        streetHeroSubtitle: "Order fast. Picked fresh.",
      },
      sections: ["hero", "categories", "footer"],
    }),
  },
  {
    id: "cozy-cafe",
    label: "Coffee / Cozy Café",
    apply: () => ({
      template: "coffee",
      settings: {
        primaryColor: "#6F4E37",
        accentColor: "#5C7F5C",
        colorScheme: "light",
        fontFamily: "serif",
        radius: "xl",
        layout: "list",
        spacing: "spacious",
        showImages: true,
        motion: "on",
        animationSpeed: "slow",
        coffeeHeroTitle: "Start your day right",
        coffeeHeroSubtitle: "Slow mornings, warm cups, and a little hush before the day begins.",
        coffeeFooterQuote: "“Take a breath. Sip slowly.”",
      },
      sections: ["hero", "featuredItems", "categories", "footer"],
      featured: { title: "Chef’s picks", maxItems: 3, itemIds: [] },
    }),
  },
  {
    id: "coffee-premium-interactive",
    label: "Coffee Premium / Interactive",
    apply: () => ({
      template: "coffee-premium",
      settings: {
        primaryColor: "#C68A4C",
        accentColor: "#E4B37A",
        colorScheme: "light",
        fontFamily: "serif",
        radius: "xl",
        layout: "grid",
        spacing: "normal",
        showImages: true,
        motion: "on",
        animationSpeed: "normal",
        coffeePremiumHeroTitle: "Crafted Coffee House",
        coffeePremiumHeroSubtitle: "Single-origin roasts, signature drinks, and pastries.",
      },
      sections: ["hero", "categories", "footer"],
    }),
  },
  {
    id: "space-experience",
    label: "Futuristic / Space",
    apply: () => ({
      template: "space",
      settings: {
        primaryColor: "#00E5FF",
        accentColor: "#7C3AED",
        colorScheme: "light",
        fontFamily: "inter",
        radius: "xl",
        layout: "grid",
        spacing: "normal",
        showImages: true,
        motion: "on",
        animationSpeed: "normal",
        templateTransition: "fade",
      },
      sections: ["hero", "banner", "featuredItems", "categories", "footer"],
      banner: { title: "Cosmic special", subtitle: "Limited transmission", ctaLabel: "Lock in", ctaHref: "#" },
      featured: { title: "Stellar picks", maxItems: 6, itemIds: [] },
    }),
  },
];
