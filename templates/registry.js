/**
 * Tawlah Template Registry — single source of truth for every template.
 *
 * Adding a new template is a 2-step process:
 *  1. Create `templates/<id>/Template.jsx` honoring the Props Contract
 *     (see `templates/_shared/propsContract.js`).
 *  2. Append an entry below.
 *
 * The rest of the system (resolver, editor options, presets, plan limits,
 * catalog, preview settings whitelist, i18n keys) reads from this list.
 */

import UniversalTemplate from "./universal/Template";
import CafeModernTemplate from "./cafe-modern/Template";
import FastFoodTemplate from "./fast-food/Template";
import FastFoodModernTemplate from "./fast-food-modern/TemplateMain";
import ClayRevealTemplate from "./clay-reveal/Template";
import DishEditorialTemplate from "./dish-editorial/Template";
import PizzaItalianTemplate from "./pizza-italian/Template";
import BakeryTemplate from "./bakery/Template";
import KidsFamilyTemplate from "./kids-family/Template";
import SteakhouseGrillTemplate from "./steakhouse-grill/Template";
import FineDiningTemplate from "./fine-dining/Template";
import LuxuryEliteTemplate from "./luxury-elite/Template";
import FuturisticTemplate from "./futuristic/Template";
import PaperFlipLiteTemplate from "./paper-flip-lite/Template";
import SocialStoryTemplate from "./social-story/Template";
import MarketplaceModernTemplate from "./marketplace-modern/Template";
import { DISH_EDITORIAL_BOTTOM_NAV, SOLID_SECTIONS, STANDARD_BOTTOM_NAV } from "./_shared/solidDefaults.js";

/** Optional location chip beside hero badge (menu settings → hero section). */
const HERO_LOCATION_FIELD = { kind: "text", path: "extras.heroLocation", label: "موقع الفرع", section: "hero" };

/** Editable hero text colors (shown in hero section of the template editor). */
const HERO_TEXT_COLOR_FIELDS = [
  { kind: "color", path: "extras.heroTitleColor", label: "Hero title color", section: "hero" },
  { kind: "color", path: "extras.heroSubtitleColor", label: "Hero subtitle color", section: "hero" },
  { kind: "color", path: "extras.heroBadgeColor", label: "Hero badge color", section: "hero" },
  { kind: "color", path: "extras.heroLocationColor", label: "Hero location color", section: "hero" },
  { kind: "color", path: "extras.heroCtaTextColor", label: "Hero CTA text color", section: "hero" },
  { kind: "color", path: "extras.heroContactTextColor", label: "Hero contact text color", section: "hero" },
  { kind: "color", path: "extras.heroRatingTextColor", label: "Hero rating text color", section: "hero" },
];

/** @type {import('./_shared/propsContract').TemplateRegistryEntry[]} */
export const TEMPLATE_REGISTRY = [
  {
    id: "marketplace-modern",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "marketplace",
    capabilities: { colors: true, branding: true, typography: true, pages: true, sections: false, layoutEditing: false },
    component: MarketplaceModernTemplate,
    plan: "pro",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.marketplace.name",
      descKey: "tmpl.catalog.marketplace.desc",
      tags: ["App", "Marketplace", "Modern"],
      categories: ["all", "app"],
      previewSrc: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Modern marketplace layout",
      recommended: false,
      targeting: "Multi-category food delivery and modern apps",
      paletteHint: ["#FF4500", "#FFFFFF"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#FF4500",
      fontFamily: "system",
      radius: "xl",
      experienceNavigation: { type: "bottom-nav" },
      layoutEngine: { type: "marketplace" },
      pages: [
        { id: "home", meta: { type: "home", icon: "home", visibility: "visible", navigationLabel: "Home", navigationOrder: 1 } },
        { id: "categories", meta: { type: "categories", icon: "grid", visibility: "visible", navigationLabel: "Categories", navigationOrder: 2 } },
        { id: "offers", meta: { type: "offers", icon: "tag", visibility: "visible", navigationLabel: "Offers", navigationOrder: 3 } },
        { id: "favorites", meta: { type: "favorites", icon: "heart", visibility: "visible", navigationLabel: "Favorites", navigationOrder: 4 } },
        { id: "cart", meta: { type: "cart", icon: "shopping-bag", visibility: "visible", navigationLabel: "Cart", navigationOrder: 5 } }
      ]
    },
    editableFields: [
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
      { kind: "text", path: "restaurantLocation", label: "Restaurant Location", section: "header" },
      { kind: "select", path: "banner.enabled", label: "Show Banner", section: "banner", options: [{ value: "true", label: "Enabled" }, { value: "false", label: "Disabled" }] },
      { kind: "text", path: "banner.badge", label: "Banner Badge", section: "banner" },
      { kind: "text", path: "banner.title", label: "Banner Title", section: "banner" },
      { kind: "text", path: "banner.buttonText", label: "Banner Button Text", section: "banner" },
      { kind: "text", path: "banner.emoji", label: "Banner Emoji", section: "banner" },
    ],
  },
  {
    id: "universal",
    editingMode: "full",
    experienceType: "builder",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: true, sections: true, layoutEditing: true },
    component: UniversalTemplate,
    plan: "free",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.universal.name",
      descKey: "tmpl.catalog.universal.desc",
      tags: ["Clean", "Versatile", "Default"],
      categories: ["all"],
      previewSrc:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Minimal plated dish on a bright surface",
      recommended: true,
      targeting: "Any restaurant — safe default",
      paletteHint: ["#111827", "#9CA3AF"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#111827",
      fontFamily: "system",
      radius: "xl",
      layout: "grid",
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      spacing: "normal",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: STANDARD_BOTTOM_NAV,
      extras: {
        heroSubtitle: "نكهات مختارة · خدمة سريعة",
        heroCtaLabel: "تصفح القائمة",
        heroTitleColor: "#18181b",
        heroSubtitleColor: "#52525b",
        heroBadgeColor: "#3f3f46",
        heroCtaTextColor: "#ffffff",
        heroContactTextColor: "#3f3f46",
        heroRatingTextColor: "#111827",
        pageLoader: { id: "fade-brand", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero slogan", section: "hero" },
      { kind: "text", path: "extras.heroCtaLabel", label: "Hero CTA label", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["minimal", "modern", "classic", "default"],
  },
  {
    id: "cafe-modern",
    editingMode: "limited",
    experienceType: "brand",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: CafeModernTemplate,
    plan: "free",
    meta: {
      hidden: true,
      nameKey: "tmpl.catalog.cafe-modern.name",
      descKey: "tmpl.catalog.cafe-modern.desc",
      tags: ["Cozy", "Warm", "Drinks"],
      categories: ["all", "cafe"],
      previewSrc:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Coffee cup and café atmosphere",
      targeting: "Cafés, coffee shops, brunch spots",
      paletteHint: ["#6F4E37", "#A47551"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#6F4E37",
      accentColor: "#A47551",
      fontFamily: "serif",
      radius: "xl",
      layout: "list",
      layoutMode: "horizontalrails",
      spacing: "spacious",
      showImages: true,
      extras: {
        heroBadge: "مقهى",
        heroQuote: "صباح هادئ وفنجان دافئ.",
        pageLoader: { id: "fade-brand", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroQuote", label: "Hero quote", section: "hero" },
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["coffee", "cozy-cafe", "cozycafe", "cafe", "coffee-premium", "coffeepremium"],
  },
  {
    id: "fast-food",
    editingMode: "full",
    experienceType: "builder",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: true, sections: true, layoutEditing: true },
    component: FastFoodTemplate,
    plan: "pro",
    meta: {
      hidden: true,
      nameKey: "tmpl.catalog.fast-food.name",
      descKey: "tmpl.catalog.fast-food.desc",
      tags: ["Bold", "Energetic", "Combos"],
      categories: ["all", "fast-food"],
      previewSrc:
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Juicy burger close-up",
      targeting: "Burgers, fried chicken, fast-casual",
      paletteHint: ["#E11D48", "#FACC15"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#E11D48",
      accentColor: "#FACC15",
      fontFamily: "system",
      radius: "lg",
      layout: "grid",
      layoutMode: "horizontalrails",
      spacing: "compact",
      showImages: true,
      bottomNav: { enabled: true, style: "floating" },
      extras: {
        heroBadge: "الأكثر طلبًا الآن",
        heroTitle: "وجبات سريعة",
        heroSubtitle: "اطلب بسرعة واستمتع بطعم طازج.",
        pageLoader: { id: "fade-brand", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "image", path: "cover", label: "Cover image" },
    ],
    aliases: ["street-food", "streetfood", "fast"],
  },
  {
    id: "fast-food-modern",
    editingMode: "full",
    experienceType: "builder",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: true, sections: true, layoutEditing: true },
    component: FastFoodModernTemplate,
    plan: "free",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.fast-food-modern.name",
      descKey: "tmpl.catalog.fast-food-modern.desc",
      tags: ["Playful", "Bold", "Mobile App"],
      categories: ["all", "fast-food", "creative"],
      previewSrc:
        "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Modern burger with vibrant fast-food styling",
      targeting: "Fast-food brands wanting mobile-app inspired ordering vibes",
      paletteHint: ["#EF4444", "#F59E0B"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#EF4444",
      accentColor: "#F59E0B",
      fontFamily: "inter",
      radius: "2xl",
      layout: "grid",
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      spacing: "compact",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: STANDARD_BOTTOM_NAV,
      extras: {
        heroBadge: "وجبات سريعة",
        heroTitle: "الوجبات السريعة العصرية",
        heroSubtitle: "اختر بنقرة واستمتع.",
        heroCtaLabel: "اطلب الآن",
        heroCtaHref: "",
        heroTitleColor: "#18181b",
        heroSubtitleColor: "#52525b",
        heroBadgeColor: "#be123c",
        heroCtaTextColor: "#ffffff",
        heroContactTextColor: "#3f3f46",
        heroRatingTextColor: "#be123c",
        searchEnabled: true,
        pageLoader: { id: "fade-brand", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "text", path: "extras.heroCtaLabel", label: "Hero CTA label", section: "hero" },
      { kind: "text", path: "extras.heroCtaHref", label: "Hero CTA link", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["fastfood-modern", "fast-food-app", "mobile-fast-food"],
  },
  {
    id: "clay-reveal",
    editingMode: "custom",
    experienceType: "app",
    layoutType: "app",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: ClayRevealTemplate,
    plan: "pro",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.clay-reveal.name",
      descKey: "tmpl.catalog.clay-reveal.desc",
      tags: ["Premium", "Playful", "Reveal"],
      categories: ["all", "fast-food", "creative"],
      previewSrc:
        "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Premium food app reveal template",
      targeting: "Brands wanting a memorable app-like reveal hero interaction",
      paletteHint: ["#7C3AED", "#22C55E"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#7C3AED",
      accentColor: "#22C55E",
      fontFamily: "inter",
      radius: "2xl",
      layout: "grid",
      spacing: "compact",
      showImages: true,
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      sections: SOLID_SECTIONS,
      bottomNav: STANDARD_BOTTOM_NAV,
      extras: {
        heroTitle: "اكتشف النكهات",
        heroTitleColor: "#18181b",
        heroSubtitleColor: "#52525b",
        heroBadgeColor: "#6d28d9",
        heroCtaTextColor: "#ffffff",
        heroContactTextColor: "#3f3f46",
        heroRatingTextColor: "#6d28d9",
        searchEnabled: true,
        heroReveal: true,
        revealStyle: "cloche",
        revealSpeed: "smooth",
        pageLoader: { id: "cloche", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "select", path: "extras.searchEnabled", label: "Enable search", section: "hero", options: [{ value: "true", label: "Enabled" }, { value: "false", label: "Disabled" }] },
      { kind: "select", path: "extras.heroReveal", label: "Hero reveal", section: "hero", options: [{ value: "true", label: "Enabled" }, { value: "false", label: "Disabled" }] },
      { kind: "select", path: "extras.revealStyle", label: "Reveal style", section: "hero", options: [{ value: "cloche", label: "Cloche" }, { value: "off", label: "Off" }] },
      { kind: "select", path: "extras.revealSpeed", label: "Reveal speed", section: "hero", options: [{ value: "snappy", label: "Snappy" }, { value: "smooth", label: "Smooth" }, { value: "slow", label: "Slow" }] },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["food-reveal", "reveal", "clay"],
  },
  {
    id: "dish-editorial",
    editingMode: "limited",
    experienceType: "editorial",
    layoutType: "magazine",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: DishEditorialTemplate,
    plan: "pro",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.dish-editorial.name",
      descKey: "tmpl.catalog.dish-editorial.desc",
      tags: ["Editorial", "Minimal", "Serif"],
      categories: ["all", "premium", "creative"],
      previewSrc:
        "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Editorial minimal plated dish",
      targeting: "Premium, editorial-feeling restaurants and bistros",
      paletteHint: ["#0A0A0A", "#FFFFFF"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#0A0A0A",
      fontFamily: "serif",
      radius: "none",
      layout: "grid",
      layoutMode: "grid",
      categoryMode: "tabswithall",
      spacing: "spacious",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: DISH_EDITORIAL_BOTTOM_NAV,
      extras: {
        heroBadge: "اختيار الشيف",
        heroTitle: "ألذ المأكولات بانتظارك",
        heroSubtitle: "نكهات مختارة · عرض يومي",
        heroCtaLabel: "تصفح القائمة",
        heroOverlay: "strong",
        heroTitleColor: "#fafafa",
        heroSubtitleColor: "#e4e4e7",
        heroBadgeColor: "#e5e7eb",
        heroCtaTextColor: "#ffffff",
        heroContactTextColor: "#f4f4f5",
        heroRatingTextColor: "#e4e4e7",
        tone: "light",
        pageLoader: { id: "fine-line", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "text", path: "extras.heroCtaLabel", label: "Hero CTA label", section: "hero" },
      { kind: "select", path: "extras.tone", label: "Tone", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }] },
      { kind: "select", path: "extras.heroOverlay", label: "Hero overlay", section: "hero", options: [{ value: "strong", label: "Strong" }, { value: "soft", label: "Soft" }] },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["editorial", "dish", "minimal-editorial"],
  },
  {
    id: "pizza-italian",
    editingMode: "limited",
    experienceType: "brand",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: PizzaItalianTemplate,
    plan: "pro",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.pizza-italian.name",
      descKey: "tmpl.catalog.pizza-italian.desc",
      tags: ["Rustic", "Italian", "Classic"],
      categories: ["all"],
      previewSrc:
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Wood-fired Italian pizza",
      targeting: "Pizza, pasta, Italian restaurants",
      paletteHint: ["#B91C1C", "#65A30D"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#B91C1C",
      accentColor: "#65A30D",
      fontFamily: "serif",
      radius: "lg",
      layout: "grid",
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      spacing: "normal",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: STANDARD_BOTTOM_NAV,
      extras: {
        heroBadge: "تراتوريا",
        heroSubtitle: "بيتزا تقليدية بنكهة إيطالية أصيلة",
        heroCtaLabel: "اطلب الآن",
        heroTitleColor: "#450a0a",
        heroSubtitleColor: "#7f1d1d",
        heroBadgeColor: "#b91c1c",
        heroCtaTextColor: "#ffffff",
        heroContactTextColor: "#7f1d1d",
        heroRatingTextColor: "#b91c1c",
        pageLoader: { id: "pizza-steam", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero slogan", section: "hero" },
      { kind: "text", path: "extras.heroCtaLabel", label: "Hero CTA label", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
  },
  {
    id: "bakery",
    editingMode: "limited",
    experienceType: "brand",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: BakeryTemplate,
    plan: "pro",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.bakery.name",
      descKey: "tmpl.catalog.bakery.desc",
      tags: ["Pastel", "Sweet", "Photo-first"],
      categories: ["all"],
      previewSrc:
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Fresh croissants in a bakery window",
      targeting: "Bakeries, pâtisseries, cake shops",
      paletteHint: ["#D97706", "#FBBF24"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#D97706",
      accentColor: "#FBBF24",
      fontFamily: "serif",
      radius: "2xl",
      layout: "grid",
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      spacing: "normal",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: STANDARD_BOTTOM_NAV,
      extras: {
        heroBadge: "مخبز",
        heroSubtitle: "خبز طازج كل صباح · حلويات بنكهات بيتية",
        heroTitleColor: "#451a03",
        heroSubtitleColor: "#78350f",
        heroBadgeColor: "#b45309",
        heroCtaTextColor: "#ffffff",
        heroContactTextColor: "#78350f",
        heroRatingTextColor: "#92400e",
        pageLoader: { id: "bakery-dust", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
  },
  {
    id: "paper-flip-lite",
    editingMode: "limited",
    experienceType: "story",
    layoutType: "story",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: PaperFlipLiteTemplate,
    plan: "pro",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.paper-flip-lite.name",
      descKey: "tmpl.catalog.paper-flip-lite.desc",
      tags: ["Cinematic", "Paper", "Story"],
      categories: ["all", "cafe", "creative", "premium"],
      previewSrc:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Specialty coffee paper menu with cinematic warm light",
      targeting: "Specialty cafés and premium coffee brands seeking a paper-menu feel",
      paletteHint: ["#C8A86B", "#111111"],
      tone: "dark",
    },
    defaultSettings: {
      primaryColor: "#C8A86B",
      secondaryColor: "#0F0F12",
      accentColor: "#E7D3A5",
      fontFamily: "serif",
      radius: "xl",
      layout: "list",
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      spacing: "normal",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: { ...STANDARD_BOTTOM_NAV, enabled: false, style: "minimal" },
      extras: {
        heroBadge: "Noir Brew",
        heroTitle: "A Cinematic Coffee Story",
        heroSubtitle: "From bean to cup · slow-crafted moments",
        heroCtaLabel: "Open menu",
        heroTitleColor: "#fef3c7",
        heroSubtitleColor: "#fde68a",
        heroBadgeColor: "#fcd34d",
        heroCtaTextColor: "#111827",
        heroContactTextColor: "#fde68a",
        heroRatingTextColor: "#fcd34d",
        pageLoader: { id: "fine-line", speed: "smooth", enabled: true },
        pageFlip: {
          enabled: true,
          mode: "scroll-cinematic",
          speed: "smooth",
          shadow: "medium",
          paperTexture: "subtle",
          swipeEnabled: true,
          intensity: 1,
        },
        paper: {
          grain: 0.52,
          edgeDarkness: 0.34,
          pagePadding: 16,
        },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "text", path: "extras.heroCtaLabel", label: "Hero CTA label", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      {
        kind: "select",
        path: "extras.pageFlip.enabled",
        label: "Page flip",
        options: [
          { value: "true", label: "Enabled" },
          { value: "false", label: "Disabled" },
        ],
      },
      {
        kind: "select",
        path: "extras.pageFlip.mode",
        label: "Flip mode",
        options: [
          { value: "section", label: "Section" },
          { value: "scroll-cinematic", label: "Scroll cinematic" },
        ],
      },
      {
        kind: "select",
        path: "extras.pageFlip.speed",
        label: "Flip speed",
        options: [
          { value: "snappy", label: "Snappy" },
          { value: "smooth", label: "Smooth" },
          { value: "slow", label: "Slow" },
        ],
      },
      {
        kind: "select",
        path: "extras.pageFlip.shadow",
        label: "Page shadow",
        options: [
          { value: "soft", label: "Soft" },
          { value: "medium", label: "Medium" },
          { value: "deep", label: "Deep" },
        ],
      },
      {
        kind: "select",
        path: "extras.pageFlip.paperTexture",
        label: "Paper texture",
        options: [
          { value: "off", label: "Off" },
          { value: "subtle", label: "Subtle" },
          { value: "warm", label: "Warm" },
        ],
      },
      {
        kind: "select",
        path: "extras.pageFlip.swipeEnabled",
        label: "Swipe navigation",
        options: [
          { value: "true", label: "Enabled" },
          { value: "false", label: "Disabled" },
        ],
      },
      { kind: "number", path: "extras.pageFlip.intensity", label: "Flip intensity" },
      { kind: "number", path: "extras.paper.grain", label: "Paper grain" },
      { kind: "number", path: "extras.paper.edgeDarkness", label: "Edge darkness" },
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["paper-menu", "paperflip", "flip-book", "noir-brew"],
  },
  {
    id: "kids-family",
    editingMode: "limited",
    experienceType: "brand",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: KidsFamilyTemplate,
    plan: "pro",
    meta: {
      hidden: true,
      nameKey: "tmpl.catalog.kids-family.name",
      descKey: "tmpl.catalog.kids-family.desc",
      tags: ["Playful", "Pastel", "Family"],
      categories: ["all", "creative"],
      previewSrc:
        "https://images.unsplash.com/photo-1576107232684-1279f390859f?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Colorful kids meal",
      targeting: "Family restaurants, kids menus, playful brands",
      paletteHint: ["#F97316", "#FBBF24"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#F97316",
      accentColor: "#FBBF24",
      fontFamily: "system",
      radius: "2xl",
      layout: "grid",
      layoutMode: "horizontalrails",
      spacing: "normal",
      showImages: true,
      extras: {
        heroBadge: "متعة العائلة",
        heroSubtitle: "وجبات كبار وصغار · ألعاب · حلويات لذيذة",
        pageLoader: { id: "kids-confetti", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "image", path: "cover", label: "Cover image" },
    ],
  },
  {
    id: "steakhouse-grill",
    editingMode: "limited",
    experienceType: "brand",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: SteakhouseGrillTemplate,
    plan: "pro",
    meta: {
      hidden: true,
      nameKey: "tmpl.catalog.steakhouse-grill.name",
      descKey: "tmpl.catalog.steakhouse-grill.desc",
      tags: ["Dark", "Moody", "Grill"],
      categories: ["all", "premium"],
      previewSrc:
        "https://images.unsplash.com/photo-1558030006-450675393462?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Grilled steak on dark background",
      targeting: "Steakhouses, grills, BBQ",
      paletteHint: ["#92400E", "#D4AF37"],
      tone: "dark",
    },
    defaultSettings: {
      primaryColor: "#D4AF37",
      accentColor: "#92400E",
      fontFamily: "serif",
      radius: "lg",
      layout: "list",
      layoutMode: "horizontalrails",
      spacing: "spacious",
      showImages: true,
      extras: {
        heroBadge: "ستيك هاوس",
        heroSubtitle: "أصول الشواء · لحوم منتقاة بعناية",
        pageLoader: { id: "grill-embers", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
  },
  {
    id: "fine-dining",
    editingMode: "limited",
    experienceType: "brand",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: FineDiningTemplate,
    plan: "pro",
    meta: {
      hidden: true,
      nameKey: "tmpl.catalog.fine-dining.name",
      descKey: "tmpl.catalog.fine-dining.desc",
      tags: ["Editorial", "Refined", "Minimal"],
      categories: ["all", "premium"],
      previewSrc:
        "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Fine dining dish with dark mood lighting",
      targeting: "Fine dining, tasting menus",
      paletteHint: ["#1F2937", "#D4AF37"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#1F2937",
      accentColor: "#A78B53",
      fontFamily: "serif",
      radius: "md",
      layout: "list",
      layoutMode: "horizontalrails",
      spacing: "spacious",
      showImages: false,
      extras: {
        heroBadge: "اختيارات الشيف",
        heroSubtitle: "تجربة طعام راقية · أصناف موسمية",
        pageLoader: { id: "pizza-assemble", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "image", path: "cover", label: "Cover image" },
    ],
  },
  {
    id: "luxury-elite",
    editingMode: "limited",
    experienceType: "brand",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: LuxuryEliteTemplate,
    plan: "pro",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.luxury-elite.name",
      descKey: "tmpl.catalog.luxury-elite.desc",
      tags: ["Premium", "Gold", "Elegant"],
      categories: ["all", "premium"],
      previewSrc:
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Elegant dining table setting",
      recommended: true,
      targeting: "Hotels, upscale restaurants, fine dining",
      paletteHint: ["#D4AF37", "#0a0a0a"],
      tone: "dark",
    },
    defaultSettings: {
      primaryColor: "#D4AF37",
      accentColor: "#A78B53",
      fontFamily: "serif",
      radius: "2xl",
      layout: "grid",
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      spacing: "spacious",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: { ...STANDARD_BOTTOM_NAV, style: "docked" },
      extras: {
        heroBadge: "ميزون",
        heroSubtitle: "مختارة بعناية من الشيف · تجربة تعيد تعريف الأناقة",
        heroTitleColor: "#fffbeb",
        heroSubtitleColor: "#fde68a",
        heroBadgeColor: "#fde68a",
        heroCtaTextColor: "#18181b",
        heroContactTextColor: "#fef3c7",
        heroRatingTextColor: "#fde68a",
        pageLoader: { id: "pizza-assemble", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["luxury"],
  },
  {
    id: "futuristic",
    editingMode: "custom",
    experienceType: "app",
    layoutType: "app",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: FuturisticTemplate,
    plan: "pro",
    meta: {
      hidden: true,
      nameKey: "tmpl.catalog.futuristic.name",
      descKey: "tmpl.catalog.futuristic.desc",
      tags: ["Futuristic", "Neon", "Creative"],
      categories: ["all", "creative"],
      previewSrc:
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Abstract neon lights and dark background",
      recommended: true,
      targeting: "Creative concepts, neon brands, modern bars",
      paletteHint: ["#00E5FF", "#7C3AED"],
      tone: "neon",
    },
    defaultSettings: {
      primaryColor: "#00E5FF",
      accentColor: "#7C3AED",
      fontFamily: "inter",
      radius: "xl",
      layout: "grid",
      layoutMode: "horizontalrails",
      spacing: "normal",
      showImages: true,
      extras: {
        heroBadge: "أهلًا بك",
        heroTitle: "طاولة · المستقبل",
        heroSubtitle: "اكتشف القائمة في فضاء جديد",
        pageLoader: { id: "neon-scan", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "image", path: "cover", label: "Cover image" },
    ],
    aliases: ["space", "futuristic-space", "space-experience", "neon"],
  },
  {
    id: "social-story",
    editingMode: "custom",
    experienceType: "story",
    layoutType: "story",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    component: SocialStoryTemplate,
    plan: "free",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.social-story.name",
      descKey: "tmpl.catalog.social-story.desc",
      tags: ["Story", "Immersive", "Modern"],
      categories: ["all", "creative"],
      previewSrc:
        "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Social media story format food menu",
      recommended: true,
      targeting: "Modern cafes, trendy food trucks, social media brands",
      paletteHint: ["#000000", "#FFFFFF"],
      tone: "modern",
    },
    defaultSettings: {
      primaryColor: "#E1306C",
      accentColor: "#F56040",
      fontFamily: "inter",
      radius: "none",
      layout: "grid",
      layoutMode: "horizontalrails",
      spacing: "normal",
      showImages: true,
      experienceNavigation: { type: "hidden" },
      layoutEngine: { type: "story" },
      extras: {},
    },
    editableFields: [],
    aliases: ["story", "tiktok", "reels"],
  },
];

/**
 * The fallback template id used when a template id is unknown.
 * Must always exist in TEMPLATE_REGISTRY.
 */
export const DEFAULT_TEMPLATE_ID = "universal";

/**
 * Build a flat alias→id map from the registry for resolver lookups.
 * @returns {Record<string, string>}
 */
function buildAliasMap() {
  const map = {};
  for (const entry of TEMPLATE_REGISTRY) {
    const id = String(entry.id).toLowerCase();
    map[id] = id;
    if (Array.isArray(entry.aliases)) {
      for (const a of entry.aliases) {
        const ka = String(a || "").toLowerCase().trim();
        if (ka && !map[ka]) map[ka] = id;
      }
    }
  }
  return map;
}

const ALIAS_MAP = buildAliasMap();

/**
 * Resolve a template id (possibly an alias or unknown value) to the canonical
 * registry id. Returns DEFAULT_TEMPLATE_ID when there is no match.
 * @param {string|null|undefined} input
 * @returns {string}
 */
export function resolveTemplateId(input) {
  const key = String(input || "").trim().toLowerCase();
  if (!key) return DEFAULT_TEMPLATE_ID;
  return ALIAS_MAP[key] || DEFAULT_TEMPLATE_ID;
}

/**
 * Get the registry entry for a given id (alias-aware).
 * Always returns an entry; falls back to the default template when missing.
 * @param {string|null|undefined} id
 * @returns {import('./_shared/propsContract').TemplateRegistryEntry}
 */
export function getTemplateEntry(id) {
  const canonical = resolveTemplateId(id);
  const found = TEMPLATE_REGISTRY.find((t) => t.id === canonical);
  if (found) return found;
  return TEMPLATE_REGISTRY.find((t) => t.id === DEFAULT_TEMPLATE_ID) ?? TEMPLATE_REGISTRY[0];
}

/**
 * List of canonical ids in registry order.
 * @returns {string[]}
 */
export function listTemplateIds() {
  return TEMPLATE_REGISTRY.map((t) => t.id);
}

/**
 * List of ids for templates that are publicly selectable (not drafts).
 * Templates with `meta.hidden === true` are treated as drafts and excluded
 * from the menu creation wizard, the catalog, and the editor preset list.
 * @returns {string[]}
 */
export function listPublishedTemplateIds() {
  return TEMPLATE_REGISTRY.filter((t) => !t?.meta?.hidden).map((t) => t.id);
}

/**
 * List of registry entries available to a given plan tier (cumulative).
 * Plan order: free < pro.
 * @param {'free'|'pro'} plan
 * @returns {import('./_shared/propsContract').TemplateRegistryEntry[]}
 */
export function templatesAllowedForPlan(plan) {
  const tier = plan === "pro" ? 2 : 1;
  const rank = (p) => (p === "pro" ? 2 : 1);
  return TEMPLATE_REGISTRY.filter((t) => rank(t.plan) <= tier);
}
