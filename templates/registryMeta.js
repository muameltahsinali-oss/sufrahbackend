/**
 * Template registry metadata — safe for server/API imports (no React components).
 */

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
export const TEMPLATE_REGISTRY_META = [
  {
    id: "marketplace-modern",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "marketplace",
    capabilities: { colors: true, branding: true, typography: true, pages: true, sections: false, layoutEditing: false },
    plan: "starter",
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
        { id: "home", meta: { type: "home", icon: "home", visibility: "visible", navigationLabel: "الرئيسية", navigationOrder: 1 } },
        { id: "categories", meta: { type: "categories", icon: "grid", visibility: "visible", navigationLabel: "التصنيفات", navigationOrder: 2 } },
        { id: "offers", meta: { type: "offers", icon: "tag", visibility: "visible", navigationLabel: "العروض", navigationOrder: 3 } },
        { id: "favorites", meta: { type: "favorites", icon: "heart", visibility: "visible", navigationLabel: "المفضلة", navigationOrder: 4 } },
        { id: "cart", meta: { type: "cart", icon: "shopping-bag", visibility: "visible", navigationLabel: "السلة", navigationOrder: 5 } }
      ],
      extras: {
        bannerEnabled: true,
        smartBannerEnabled: true,
        smartBannerNewItemDays: 7,
        bannerBadge: "",
        bannerTitle: "",
        bannerButtonText: "اطلب الآن",
        bannerCtaHref: "#offers",
        bannerEmoji: "🍔",
      },
    },
    editableFields: [
      { kind: "image", path: "cover", label: "صورة الغلاف" },
      { kind: "image", path: "logo", label: "اللوغو" },
      { kind: "text", path: "extras.restaurantLocation", label: "موقع المطعم" },
      { kind: "text", path: "extras.locationUrl", label: "رابط موقع المطعم" },
      { kind: "select", path: "extras.bannerEnabled", label: "عرض البانر الإعلاني", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      { kind: "select", path: "extras.smartBannerEnabled", label: "تحديث تلقائي للبانر", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      {
        kind: "select",
        path: "extras.smartBannerNewItemDays",
        label: "مدة اعتبار الصنف جديداً",
        options: [
          { value: "3", label: "3 أيام" },
          { value: "7", label: "7 أيام" },
          { value: "14", label: "14 يوماً" },
        ],
      },
      { kind: "text", path: "extras.bannerTitle", label: "عنوان مخصص (اختياري)", hintKey: "editor.smartBanner.customTitleHint" },
      { kind: "text", path: "extras.bannerBadge", label: "شارة مخصصة (اختياري)", hintKey: "editor.smartBanner.customBadgeHint" },
      { kind: "text", path: "extras.bannerButtonText", label: "نص زر البانر" },
      { kind: "text", path: "extras.bannerEmoji", label: "إيموجي البانر" },
    ],
  },
  {
    id: "fast-food-modern",
    editingMode: "full",
    experienceType: "builder",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: true, sections: true, layoutEditing: true },
    plan: "starter",
    meta: {
      hidden: true,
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
    aliases: ["fastfood-modern", "fast-food-app", "mobile-fast-food", "universal", "minimal", "modern", "classic", "default"],
  },
  {
    id: "fresh-bistro",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "app",
    capabilities: { colors: true, branding: true, typography: false, pages: false, sections: false, layoutEditing: false },
    plan: "starter",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.fresh-bistro.name",
      descKey: "tmpl.catalog.fresh-bistro.desc",
      tags: ["Fresh", "App", "Bistro", "Healthy"],
      categories: ["all", "app"],
      previewSrc: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Fresh bistro food app experience",
      recommended: true,
      targeting: "Healthy food restaurants, bistros, fresh food concepts",
      paletteHint: ["#10B981", "#FFFFFF"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#10B981",
      fontFamily: "inter",
      radius: "2xl",
      experienceNavigation: { type: "bottom-nav" },
      layoutEngine: { type: "app" },
      extras: {
        bannerEnabled: true,
        smartBannerEnabled: true,
        smartBannerNewItemDays: 7,
        bannerTitle: "",
        bannerBadge: "",
        bannerButtonText: "اطلب الآن",
        bannerCtaHref: "#offers",
        bannerEmoji: "🥗",
        heroTagline: "صحة ولذة في كل وجبة",
        openingHours: "9:00 ص — 11:00 م",
      },
    },
    editableFields: [
      { kind: "image", path: "cover", label: "صورة الغلاف" },
      { kind: "image", path: "logo", label: "اللوغو" },
      { kind: "text", path: "extras.heroTagline", label: "الشعار الترحيبي" },
      { kind: "select", path: "extras.bannerEnabled", label: "عرض البانر", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      { kind: "select", path: "extras.smartBannerEnabled", label: "تحديث تلقائي للبانر", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      {
        kind: "select",
        path: "extras.smartBannerNewItemDays",
        label: "مدة اعتبار الصنف جديداً",
        options: [
          { value: "3", label: "3 أيام" },
          { value: "7", label: "7 أيام" },
          { value: "14", label: "14 يوماً" },
        ],
      },
      { kind: "text", path: "extras.bannerTitle", label: "عنوان مخصص (اختياري)", hintKey: "editor.smartBanner.customTitleHint" },
      { kind: "text", path: "extras.bannerBadge", label: "شارة مخصصة (اختياري)", hintKey: "editor.smartBanner.customBadgeHint" },
      { kind: "text", path: "extras.bannerButtonText", label: "نص زر البانر" },
      { kind: "text", path: "extras.bannerEmoji", label: "إيموجي البانر" },
      { kind: "text", path: "extras.restaurantLocation", label: "نص موقع المطعم" },
      { kind: "text", path: "extras.locationUrl", label: "رابط موقع المطعم" },
      { kind: "text", path: "extras.openingHours", label: "أوقات العمل" },
      { kind: "text", path: "extras.contactPhone", label: "رقم التواصل" },
      { kind: "text", path: "extras.aboutStory", label: "قصة المطعم" },
      { kind: "text", path: "extras.instagramUrl", label: "رابط انستغرام" },
    ],
    aliases: ["bistro", "fresh", "healthy-food", "snap-eats", "fresh-food"],
  },
  {
    id: "product-orbit",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "showcase",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    plan: "starter",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.product-orbit.name",
      descKey: "tmpl.catalog.product-orbit.desc",
      tags: ["Showcase", "Orbit", "Premium", "Food App"],
      categories: ["all", "app", "premium"],
      previewSrc: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Premium circular orbit product showcase experience",
      recommended: true,
      targeting: "Luxury restaurants, signature food brands, immersive product showcases",
      paletteHint: ["#10B981", "#0D0D0C"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#10B981",
      fontFamily: "inter",
      radius: "3xl",
      experienceNavigation: { type: "bottom-nav" },
      layoutEngine: { type: "showcase" },
      extras: {
        backgroundStyle: "light-neutral",
        curvedShapeColor: "#0D0D0C",
        onboardingTitle: "باستا برو",
        onboardingTagline: "صحة ولذة في كل وجبة، اطلب أطباقك المفضلة بنقرة واحدة.",
        onboardingHeroImage: "",
        openingHours: "09:00 ص — 11:00 م",
        restaurantLocation: "شارع المتنبي، بغداد",
        contactPhone: "+964 770 123 4567",
        aboutStory: "نقدم أشهى أنواع المكرونة المحضرة يدوياً بلمسة شيف فاخرة ومكونات صحية وعضوية 100%.",
        instagramUrl: "https://instagram.com",
      },
    },
    editableFields: [
      { kind: "image", path: "cover", label: "صورة الغلاف" },
      { kind: "image", path: "logo", label: "اللوغو" },
      { kind: "color", path: "extras.curvedShapeColor", label: "لون الخلفية المنحنية" },
      { kind: "select", path: "extras.backgroundStyle", label: "نمط الخلفية العامة", options: [{ value: "light-neutral", label: "فاتح" }, { value: "dark", label: "داكن" }] },
      { kind: "text", path: "extras.onboardingTitle", label: "عنوان شاشة الترحيب" },
      { kind: "text", path: "extras.onboardingTagline", label: "شعار شاشة الترحيب" },
      { kind: "image", path: "extras.onboardingHeroImage", label: "صورة شاشة الترحيب" },
      { kind: "text", path: "extras.restaurantLocation", label: "موقع المطعم" },
      { kind: "text", path: "extras.locationUrl", label: "رابط موقع المطعم" },
      { kind: "text", path: "extras.openingHours", label: "أوقات العمل" },
      { kind: "text", path: "extras.contactPhone", label: "رقم التواصل" },
      { kind: "textarea", path: "extras.aboutStory", label: "قصة المطعم" },
      { kind: "text", path: "extras.instagramUrl", label: "رابط انستغرام" },
    ],
    aliases: ["orbit", "product-orbit", "showcase-orbit"],
  },
  {
    id: "moody-food",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "app",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    plan: "starter",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.moody-food.name",
      descKey: "tmpl.catalog.moody-food.desc",
      tags: ["Dark", "Artisan", "App", "Premium"],
      categories: ["all", "app", "cafe", "premium"],
      previewSrc: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Moody dark artisan food app experience",
      recommended: false,
      targeting: "Bakeries, artisan food brands, premium dark-mode restaurants",
      paletteHint: ["#FFB38E", "#1A1A1A"],
      tone: "dark",
    },
    defaultSettings: {
      primaryColor: "#FFB38E",
      accentColor: "#FF9A6C",
      fontFamily: "inter",
      radius: "2xl",
      experienceNavigation: { type: "bottom-nav" },
      layoutEngine: { type: "app" },
      extras: {
        appearanceMode: "dark",
        displayFont: "script",
        onboardingTitle: "أشهى الأطباق في مكان واحد",
        onboardingTagline: "اطلب ما تحب بكل سهولة من قائمتنا المميزة.",
        onboardingHeroImage: "",
        bannerEnabled: true,
        smartBannerEnabled: true,
        smartBannerNewItemDays: 7,
        bannerTitle: "",
        bannerBadge: "",
        bannerButtonText: "اطلب الآن",
        bannerCtaHref: "#offers",
        bannerEmoji: "🥐",
        openingHours: "9:00 ص — 11:00 م",
        restaurantLocation: "",
        contactPhone: "",
        aboutStory: "",
        instagramUrl: "",
      },
    },
    editableFields: [
      { kind: "image", path: "cover", label: "صورة الغلاف" },
      { kind: "image", path: "logo", label: "اللوغو" },
      {
        kind: "select",
        path: "extras.appearanceMode",
        label: "المظهر الافتراضي",
        options: [{ value: "dark", label: "داكن" }, { value: "light", label: "فاتح" }],
      },
      {
        kind: "select",
        path: "extras.displayFont",
        label: "خط اسم المطعم",
        options: [
          { value: "script", label: "أميري — يدوي أنيق" },
          { value: "display", label: "المسيري — عرض فاخر" },
          { value: "cairo", label: "قاهرة — عصري عريض" },
          { value: "naskh", label: "نسخ — كلاسيكي" },
          { value: "sans", label: "IBM Plex — عادي" },
        ],
      },
      { kind: "text", path: "extras.onboardingTitle", label: "عنوان شاشة الترحيب" },
      { kind: "text", path: "extras.onboardingTagline", label: "شعار شاشة الترحيب" },
      { kind: "image", path: "extras.onboardingHeroImage", label: "صورة شاشة الترحيب" },
      { kind: "select", path: "extras.bannerEnabled", label: "عرض البانر", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      { kind: "select", path: "extras.smartBannerEnabled", label: "تحديث تلقائي للبانر", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      {
        kind: "select",
        path: "extras.smartBannerNewItemDays",
        label: "مدة اعتبار الصنف جديداً",
        options: [
          { value: "3", label: "3 أيام" },
          { value: "7", label: "7 أيام" },
          { value: "14", label: "14 يوماً" },
        ],
      },
      { kind: "text", path: "extras.bannerTitle", label: "عنوان مخصص (اختياري)", hintKey: "editor.smartBanner.customTitleHint" },
      { kind: "text", path: "extras.bannerBadge", label: "شارة مخصصة (اختياري)", hintKey: "editor.smartBanner.customBadgeHint" },
      { kind: "text", path: "extras.bannerButtonText", label: "نص زر البانر" },
      { kind: "text", path: "extras.bannerEmoji", label: "إيموجي البانر" },
      { kind: "text", path: "extras.restaurantLocation", label: "موقع المطعم" },
      { kind: "text", path: "extras.locationUrl", label: "رابط موقع المطعم" },
      { kind: "text", path: "extras.openingHours", label: "أوقات العمل" },
      { kind: "text", path: "extras.contactPhone", label: "رقم التواصل" },
      { kind: "textarea", path: "extras.aboutStory", label: "قصة المطعم" },
      { kind: "text", path: "extras.instagramUrl", label: "رابط انستغرام" },
    ],
    aliases: ["moody", "artisan-dark", "home-baking"],
  },
  {
    id: "cozy-coffee",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "app",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: false, layoutEditing: false },
    plan: "starter",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.cozy-coffee.name",
      descKey: "tmpl.catalog.cozy-coffee.desc",
      tags: ["Café", "Cozy", "Coffee", "Warm"],
      categories: ["all", "app", "cafe", "premium"],
      previewSrc: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Warm cozy coffee shop app with chocolate cards and tan accents",
      recommended: false,
      targeting: "Coffee shops, roasteries, and cozy cafés",
      paletteHint: ["#C4A77D", "#3D2914"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#C4A77D",
      secondaryColor: "#3D2914",
      accentColor: "#A8895C",
      fontFamily: "serif",
      radius: "2xl",
      experienceNavigation: { type: "bottom-nav" },
      layoutEngine: { type: "app" },
      extras: {
        appearanceMode: "light",
        displayFont: "display",
        onboardingTitle: "قهوتك المفضلة في مكان واحد",
        onboardingTagline: "اكتشف مشروباتنا وحلوياتنا واطلب بكل سهولة.",
        onboardingHeroImage: "",
        bannerEnabled: true,
        smartBannerEnabled: true,
        smartBannerNewItemDays: 7,
        bannerTitle: "",
        bannerBadge: "",
        bannerButtonText: "اطلب الآن",
        bannerCtaHref: "#offers",
        bannerEmoji: "☕",
        pageLoader: { id: "coffee", speed: "smooth", enabled: true },
        openingHours: "7:00 ص — 11:00 م",
        restaurantLocation: "",
        contactPhone: "",
        aboutStory: "",
        instagramUrl: "",
      },
    },
    editableFields: [
      { kind: "image", path: "cover", label: "صورة الغلاف" },
      { kind: "image", path: "logo", label: "اللوغو" },
      {
        kind: "select",
        path: "extras.appearanceMode",
        label: "المظهر الافتراضي",
        options: [{ value: "light", label: "فاتح" }, { value: "dark", label: "داكن" }],
      },
      {
        kind: "select",
        path: "extras.displayFont",
        label: "خط اسم المطعم",
        options: [
          { value: "script", label: "أميري — يدوي أنيق" },
          { value: "display", label: "المسيري — عرض فاخر" },
          { value: "cairo", label: "قاهرة — عصري عريض" },
          { value: "naskh", label: "نسخ — كلاسيكي" },
          { value: "sans", label: "IBM Plex — عادي" },
        ],
      },
      { kind: "text", path: "extras.onboardingTitle", label: "عنوان شاشة الترحيب" },
      { kind: "text", path: "extras.onboardingTagline", label: "شعار شاشة الترحيب" },
      { kind: "image", path: "extras.onboardingHeroImage", label: "صورة شاشة الترحيب" },
      { kind: "select", path: "extras.bannerEnabled", label: "عرض البانر", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      { kind: "select", path: "extras.smartBannerEnabled", label: "تحديث تلقائي للبانر", options: [{ value: "true", label: "تفعيل" }, { value: "false", label: "تعطيل" }] },
      {
        kind: "select",
        path: "extras.smartBannerNewItemDays",
        label: "مدة اعتبار الصنف جديداً",
        options: [
          { value: "3", label: "3 أيام" },
          { value: "7", label: "7 أيام" },
          { value: "14", label: "14 يوماً" },
        ],
      },
      { kind: "text", path: "extras.bannerTitle", label: "عنوان مخصص (اختياري)", hintKey: "editor.smartBanner.customTitleHint" },
      { kind: "text", path: "extras.bannerBadge", label: "شارة مخصصة (اختياري)", hintKey: "editor.smartBanner.customBadgeHint" },
      { kind: "text", path: "extras.bannerButtonText", label: "نص زر البانر" },
      { kind: "text", path: "extras.bannerEmoji", label: "إيموجي البانر" },
      { kind: "text", path: "extras.restaurantLocation", label: "موقع المطعم" },
      { kind: "text", path: "extras.locationUrl", label: "رابط موقع المطعم" },
      { kind: "text", path: "extras.openingHours", label: "أوقات العمل" },
      { kind: "text", path: "extras.contactPhone", label: "رقم التواصل" },
      { kind: "textarea", path: "extras.aboutStory", label: "قصة المطعم" },
      { kind: "text", path: "extras.instagramUrl", label: "رابط انستغرام" },
    ],
    aliases: ["cozy-cafe", "coffee-shop", "cafe-modern"],
  },
  {
    id: "social-story",
    editingMode: "limited",
    experienceType: "story",
    layoutType: "story",
    capabilities: { colors: true, branding: true, typography: false, pages: false, sections: false, layoutEditing: false },
    plan: "growth",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.social-story.name",
      descKey: "tmpl.catalog.social-story.desc",
      tags: ["Story", "Swipe", "Creative", "Social"],
      categories: ["all", "creative"],
      previewSrc: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Instagram-style vertical story menu experience",
      recommended: false,
      targeting: "Restaurants wanting immersive swipe-based menu discovery",
      paletteHint: ["#FFFFFF", "#0A0A0A"],
      tone: "dark",
    },
    defaultSettings: {
      primaryColor: "#FFFFFF",
      fontFamily: "system",
      radius: "2xl",
      experienceNavigation: { type: "hidden" },
      layoutEngine: { type: "story" },
      showImages: true,
      extras: {
        heroTagline: "اسحب لاكتشاف قائمتنا",
      },
    },
    editableFields: [
      { kind: "image", path: "cover", label: "صورة الغلاف" },
      { kind: "image", path: "logo", label: "اللوغو" },
      { kind: "text", path: "extras.heroTagline", label: "الشعار الترحيبي" },
    ],
    aliases: ["story", "instagram-story", "social-stories"],
  },
  {
    id: "dish-editorial",
    editingMode: "limited",
    experienceType: "editorial",
    layoutType: "magazine",
    capabilities: { colors: true, branding: true, typography: true, pages: false, sections: true, layoutEditing: false },
    plan: "growth",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.dish-editorial.name",
      descKey: "tmpl.catalog.dish-editorial.desc",
      tags: ["Editorial", "Cinematic", "Premium", "Creative"],
      categories: ["all", "creative", "premium"],
      previewSrc: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Cinematic editorial food menu with serif typography",
      recommended: false,
      targeting: "Fine dining, chef-driven restaurants, premium editorial brands",
      paletteHint: ["#FAFAFA", "#18181B"],
      tone: "dark",
    },
    defaultSettings: {
      primaryColor: "#FAFAFA",
      fontFamily: "serif",
      radius: "md",
      layout: "list",
      showImages: true,
      categoryMode: "tabswithall",
      experienceNavigation: { type: "tabs" },
      layoutEngine: { type: "magazine" },
      sections: SOLID_SECTIONS,
      bottomNav: DISH_EDITORIAL_BOTTOM_NAV,
      extras: {
        heroBadge: "تحريري",
        heroTitle: "",
        heroSubtitle: "تجربة قائمة سينمائية بخطوط أنيقة",
        heroOverlay: "strong",
        pageLoader: { id: "fine-line", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["editorial", "cinematic-menu", "black-white"],
  },
  {
    id: "clay-reveal",
    editingMode: "full",
    experienceType: "builder",
    layoutType: "feed",
    capabilities: { colors: true, branding: true, typography: true, pages: true, sections: true, layoutEditing: true },
    plan: "growth",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.clay-reveal.name",
      descKey: "tmpl.catalog.clay-reveal.desc",
      tags: ["Interactive", "Reveal", "Creative", "Playful"],
      categories: ["all", "creative"],
      previewSrc: "https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Interactive cloche reveal hero with vibrant cards",
      recommended: false,
      targeting: "Restaurants wanting a memorable first-open interactive reveal",
      paletteHint: ["#8B5CF6", "#10B981"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#8B5CF6",
      accentColor: "#10B981",
      fontFamily: "inter",
      radius: "2xl",
      layout: "grid",
      layoutMode: "horizontalrails",
      categoryMode: "tabswithall",
      spacing: "compact",
      showImages: true,
      sections: SOLID_SECTIONS,
      bottomNav: STANDARD_BOTTOM_NAV,
      experienceNavigation: { type: "bottom-nav" },
      layoutEngine: { type: "feed" },
      extras: {
        heroBadge: "تجربة تفاعلية",
        heroTitle: "",
        heroSubtitle: "اكشف أطباقنا بتفاعل مميز",
        heroCtaLabel: "استكشف القائمة",
        searchEnabled: true,
        pageLoader: { id: "cloche", speed: "smooth", enabled: true },
      },
    },
    editableFields: [
      { kind: "text", path: "extras.heroBadge", label: "Hero badge", section: "hero" },
      HERO_LOCATION_FIELD,
      { kind: "text", path: "extras.heroTitle", label: "Hero title", section: "hero" },
      { kind: "text", path: "extras.heroSubtitle", label: "Hero subtitle", section: "hero" },
      { kind: "text", path: "extras.heroCtaLabel", label: "Hero CTA label", section: "hero" },
      ...HERO_TEXT_COLOR_FIELDS,
      { kind: "image", path: "cover", label: "Cover image" },
      { kind: "image", path: "logo", label: "Logo" },
    ],
    aliases: ["interactive", "cloche-reveal"],
  },
  {
    id: "bento-cafe",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "bento",
    capabilities: { colors: true, branding: true, typography: false, pages: false, sections: false, layoutEditing: false },
    plan: "starter",
    meta: {
      hidden: false,
      nameKey: "tmpl.catalog.bento-cafe.name",
      descKey: "tmpl.catalog.bento-cafe.desc",
      tags: ["Bento", "Café", "Creative", "Grid"],
      categories: ["all", "creative", "cafe"],
      previewSrc: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Warm bento grid café menu with asymmetric tiles",
      recommended: true,
      targeting: "Cafés, brunch spots, and modern restaurants wanting a shoppable bento layout",
      paletteHint: ["#C4A77D", "#FFF8EF"],
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#C4A77D",
      secondaryColor: "#3D2914",
      fontFamily: "serif",
      radius: "2xl",
      showImages: true,
      experienceNavigation: { type: "hidden" },
      layoutEngine: { type: "bento" },
      extras: {
        heroTagline: "اكتشف قائمتنا بلاطة بلاطة",
      },
    },
    editableFields: [
      { kind: "image", path: "cover", label: "صورة الغلاف" },
      { kind: "image", path: "logo", label: "اللوغو" },
      { kind: "text", path: "extras.heroTagline", label: "الشعار الترحيبي" },
    ],
    aliases: ["bento", "bento-grid", "cafe-bento"],
  },
  {
    id: "mall-browse",
    editingMode: "limited",
    experienceType: "app",
    layoutType: "app",
    capabilities: { colors: true, branding: true, typography: false, pages: false, sections: false, layoutEditing: false },
    plan: "starter",
    scope: "mall",
    meta: {
      hidden: true,
      nameKey: "tmpl.catalog.mall-browse.name",
      descKey: "tmpl.catalog.mall-browse.desc",
      tags: ["Mall", "Browse", "View-Only"],
      categories: ["mall"],
      previewSrc: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80&auto=format&fit=crop",
      previewAlt: "Mall browse view-only template",
      targeting: "Mall food court menus",
      tone: "light",
    },
    defaultSettings: {
      primaryColor: "#6366F1",
      fontFamily: "system",
      radius: "2xl",
    },
    editableFields: [],
    aliases: ["mall-list"],
  }
];

export const DEFAULT_TEMPLATE_ID = "marketplace-modern";

/**
 * Build a flat alias→id map from the registry for resolver lookups.
 * @returns {Record<string, string>}
 */
function buildAliasMap() {
  const map = {};
  for (const entry of TEMPLATE_REGISTRY_META) {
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
  const found = TEMPLATE_REGISTRY_META.find((t) => t.id === canonical);
  if (found) return found;
  return TEMPLATE_REGISTRY_META.find((t) => t.id === DEFAULT_TEMPLATE_ID) ?? TEMPLATE_REGISTRY_META[0];
}

const MENU_CONTENT_FIELD_KINDS = new Set(["text", "textarea", "image", "select"]);
const MENU_CONTENT_DESIGN_PATH_RE = /(?:Color|backgroundStyle|pageLoader|curvedShape)/i;

/**
 * Content-oriented editable fields for the menu content dashboard page
 * (location, banner copy, hero text, cover/logo — not design colors).
 * @param {import('./_shared/propsContract').TemplateRegistryEntry|null|undefined} entry
 */
export function getMenuContentEditableFields(entry) {
  return (entry?.editableFields || []).filter((field) => {
    if (!MENU_CONTENT_FIELD_KINDS.has(field.kind)) return false;
    if (MENU_CONTENT_DESIGN_PATH_RE.test(field.path || "")) return false;
    if (field.section && field.section !== "hero") return false;
    return true;
  });
}

/**
 * List of canonical ids in registry order.
 * @returns {string[]}
 */
export function listTemplateIds() {
  return TEMPLATE_REGISTRY_META.map((t) => t.id);
}

/**
 * List of ids for templates that are publicly selectable (not drafts).
 * Templates with `meta.hidden === true` are treated as drafts and excluded
 * from the menu creation wizard, the catalog, and the editor preset list.
 * @returns {string[]}
 */
export function listPublishedTemplateIds() {
  return TEMPLATE_REGISTRY_META.filter((t) => !t?.meta?.hidden).map((t) => t.id);
}

/**
 * List of registry entries available to a given plan tier (cumulative).
 * Plan order: starter < growth (legacy free/pro still accepted).
 * @param {'starter'|'growth'|'free'|'pro'} plan
 * @returns {import('./_shared/propsContract').TemplateRegistryEntry[]}
 */
export function templatesAllowedForPlan(plan) {
  const tier = planTierRank(plan);
  return TEMPLATE_REGISTRY_META.filter((t) => planTierRank(t.plan) <= tier);
}

/** @param {'starter'|'growth'|'free'|'pro'|string|null|undefined} plan */
function planTierRank(plan) {
  const s = String(plan || "").toLowerCase();
  if (s === "growth" || s === "pro") return 2;
  return 1;
}
