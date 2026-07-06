import { STOCK_IMAGES, isSmartPlaceholderImagesEnabled } from "../ai/placeholderImages.shared";
import { deriveFromPrimary } from "../safrahPalette";
import { mergeWithTemplateDefaults, normalizeMenuSettings } from "../menuSettings";
import { resolveTemplateId } from "../../templates/registryMeta";

const DEFAULT_LOGO = STOCK_IMAGES.burger;
const DEFAULT_COVER = STOCK_IMAGES.grill;

/** @typedef {{ menuName?: string; primaryColor?: string; logo?: string; cover?: string; locale?: string }} PreviewOverrides */

const RESTAURANT_NAMES = {
  "fast-food-modern": { ar: "برغر هاوس", en: "Burger House" },
  "marketplace-modern": { ar: "سوق المذاق", en: "Taste Market" },
  "fresh-bistro": { ar: "بistro فريش", en: "Fresh Bistro" },
  "product-orbit": { ar: "باستا برو", en: "Pasta Pro" },
  "cozy-coffee": { ar: "كوزي كوفي", en: "Cozy Coffee" },
  "hudoo": { ar: "الهدوء", en: "Hudoo" },
};

const CATALOG_BY_TEMPLATE = {
  "fast-food-modern": {
    ar: [
      {
        name: "البرغر",
        items: [
          { name: "برغر كلاسيك", price: 8500, image: STOCK_IMAGES.burger, description: "لحم مشوي مع جبن وصلصة خاصة" },
          { name: "تشيز برغر", price: 9500, image: STOCK_IMAGES.burger, description: "جبنة مذابة ولحم مزدوج" },
          { name: "دجاج كرسبي", price: 8200, image: STOCK_IMAGES.shawarma, description: "دجاج مقرمش مع مايونيز" },
        ],
      },
      {
        name: "المشروبات",
        items: [
          { name: "عصير ليمون", price: 3000, image: STOCK_IMAGES.juiceGlass, description: "منعش وطازج" },
          { name: "كولا مثلجة", price: 2000, image: STOCK_IMAGES.cola, description: "باردة ومقرمشة" },
        ],
      },
      {
        name: "الإضافات",
        items: [
          { name: "بطاطس مقلية", price: 3500, image: STOCK_IMAGES.fries, description: "ذهبية ومقرمشة" },
          { name: "حلقات بصل", price: 4000, image: STOCK_IMAGES.fries, description: "مقررمشة ولذيذة" },
        ],
      },
    ],
    en: [
      {
        name: "Burgers",
        items: [
          { name: "Classic Burger", price: 8.5, image: STOCK_IMAGES.burger, description: "Grilled beef with cheese and house sauce" },
          { name: "Cheese Smash", price: 9.5, image: STOCK_IMAGES.burger, description: "Double patty with melted cheese" },
          { name: "Crispy Chicken", price: 8.2, image: STOCK_IMAGES.shawarma, description: "Crispy chicken with mayo" },
        ],
      },
      {
        name: "Drinks",
        items: [
          { name: "Lemonade", price: 3, image: STOCK_IMAGES.juiceGlass, description: "Fresh and refreshing" },
          { name: "Iced Cola", price: 2, image: STOCK_IMAGES.cola, description: "Cold and fizzy" },
        ],
      },
      {
        name: "Sides",
        items: [
          { name: "French Fries", price: 3.5, image: STOCK_IMAGES.fries, description: "Golden and crispy" },
          { name: "Onion Rings", price: 4, image: STOCK_IMAGES.fries, description: "Crunchy and savory" },
        ],
      },
    ],
  },
  "marketplace-modern": {
    ar: [
      {
        name: "الأكثر طلباً",
        items: [
          { name: "بيتزا مارغريتا", price: 12000, image: STOCK_IMAGES.pizza, description: "جبنة طازجة وريحان" },
          { name: "شاورما لحم", price: 7500, image: STOCK_IMAGES.shawarma, description: "لحم متبل ومشوي" },
        ],
      },
      {
        name: "الوجبات",
        items: [
          { name: "ريزو دجاج", price: 9000, image: STOCK_IMAGES.rice, description: "أرز بالتوابل مع دجاج" },
          { name: "ستيك مشوي", price: 18000, image: STOCK_IMAGES.grill, description: "لحم بقري مشوي" },
          { name: "باستا كريمي", price: 11000, image: STOCK_IMAGES.pasta, description: "صلصة كريمية غنية" },
        ],
      },
      {
        name: "الحلويات",
        items: [
          { name: "كيك شوكولا", price: 5000, image: STOCK_IMAGES.dessert, description: "غني وناعم" },
          { name: "آيس كريم", price: 4500, image: STOCK_IMAGES.iceCreamCup, description: "بنكهات متنوعة" },
        ],
      },
    ],
    en: [
      {
        name: "Popular",
        items: [
          { name: "Margherita Pizza", price: 12, image: STOCK_IMAGES.pizza, description: "Fresh cheese and basil" },
          { name: "Beef Shawarma", price: 7.5, image: STOCK_IMAGES.shawarma, description: "Seasoned grilled meat" },
        ],
      },
      {
        name: "Meals",
        items: [
          { name: "Chicken Rice", price: 9, image: STOCK_IMAGES.rice, description: "Spiced rice with chicken" },
          { name: "Grilled Steak", price: 18, image: STOCK_IMAGES.grill, description: "Char-grilled beef" },
          { name: "Creamy Pasta", price: 11, image: STOCK_IMAGES.pasta, description: "Rich cream sauce" },
        ],
      },
      {
        name: "Desserts",
        items: [
          { name: "Chocolate Cake", price: 5, image: STOCK_IMAGES.dessert, description: "Rich and smooth" },
          { name: "Ice Cream", price: 4.5, image: STOCK_IMAGES.iceCreamCup, description: "Multiple flavors" },
        ],
      },
    ],
  },
  "fresh-bistro": {
    ar: [
      {
        name: "السلطات",
        items: [
          { name: "سلطة يونانية", price: 7000, image: STOCK_IMAGES.salad, description: "خضار طازجة وجبنة فيتا" },
          { name: "سلطة أفوكado", price: 8500, image: STOCK_IMAGES.salad, description: "أفوكado وليمون" },
        ],
      },
      {
        name: "العصائر",
        items: [
          { name: "عصير برتقال", price: 4000, image: STOCK_IMAGES.juiceOrange, description: "طازج 100%" },
          { name: "سموذي مانgo", price: 5500, image: STOCK_IMAGES.smoothieBanana, description: "فاكهة موسمية" },
          { name: "قهوة باردة", price: 4500, image: STOCK_IMAGES.coffee, description: "تحضير بارد" },
        ],
      },
      {
        name: "الوجبات الخفيفة",
        items: [
          { name: "توست أفوكado", price: 6500, image: STOCK_IMAGES.salad, description: "خبز محمص وبيض" },
          { name: "بowl حبوب", price: 9000, image: STOCK_IMAGES.fruitPlate, description: "حبوب كاملة وخضار" },
        ],
      },
    ],
    en: [
      {
        name: "Salads",
        items: [
          { name: "Greek Salad", price: 7, image: STOCK_IMAGES.salad, description: "Fresh greens and feta" },
          { name: "Avocado Salad", price: 8.5, image: STOCK_IMAGES.salad, description: "Avocado and lemon" },
        ],
      },
      {
        name: "Juices",
        items: [
          { name: "Orange Juice", price: 4, image: STOCK_IMAGES.juiceOrange, description: "100% fresh" },
          { name: "Mango Smoothie", price: 5.5, image: STOCK_IMAGES.smoothieBanana, description: "Seasonal fruit" },
          { name: "Cold Brew", price: 4.5, image: STOCK_IMAGES.coffee, description: "Smooth cold coffee" },
        ],
      },
      {
        name: "Light Bites",
        items: [
          { name: "Avocado Toast", price: 6.5, image: STOCK_IMAGES.salad, description: "Toasted bread and egg" },
          { name: "Grain Bowl", price: 9, image: STOCK_IMAGES.fruitPlate, description: "Whole grains and veggies" },
        ],
      },
    ],
  },
  "product-orbit": {
    ar: [
      {
        name: "المكرونة",
        items: [
          { name: "باستا ألفريدو", price: 14000, image: STOCK_IMAGES.pasta, description: "صلصة كريمية فاخرة" },
          { name: "سباغيتي بولونيز", price: 13000, image: STOCK_IMAGES.pasta, description: "لحم مطبوخ ببطء" },
        ],
      },
      {
        name: "الأطباق الرئيسية",
        items: [
          { name: "ستيك تندرloin", price: 22000, image: STOCK_IMAGES.grill, description: "لحم بقري فاخر" },
          { name: "سلمون مشوي", price: 19000, image: STOCK_IMAGES.genericMeal, description: "مع أعشاب طازجة" },
          { name: "ريزوتto فطر", price: 15000, image: STOCK_IMAGES.rice, description: "كريمي وغني" },
        ],
      },
      {
        name: "الحلويات",
        items: [
          { name: "تيراميسu", price: 7000, image: STOCK_IMAGES.dessert, description: "إيطالي كلاسيكي" },
          { name: "كريpe شوكولا", price: 6000, image: STOCK_IMAGES.crepe, description: "شوكولا بلجيكية" },
        ],
      },
    ],
    en: [
      {
        name: "Pasta",
        items: [
          { name: "Alfredo Pasta", price: 14, image: STOCK_IMAGES.pasta, description: "Luxurious cream sauce" },
          { name: "Spaghetti Bolognese", price: 13, image: STOCK_IMAGES.pasta, description: "Slow-cooked meat" },
        ],
      },
      {
        name: "Mains",
        items: [
          { name: "Tenderloin Steak", price: 22, image: STOCK_IMAGES.grill, description: "Premium beef cut" },
          { name: "Grilled Salmon", price: 19, image: STOCK_IMAGES.genericMeal, description: "With fresh herbs" },
          { name: "Mushroom Risotto", price: 15, image: STOCK_IMAGES.rice, description: "Creamy and rich" },
        ],
      },
      {
        name: "Desserts",
        items: [
          { name: "Tiramisu", price: 7, image: STOCK_IMAGES.dessert, description: "Classic Italian" },
          { name: "Chocolate Crepe", price: 6, image: STOCK_IMAGES.crepe, description: "Belgian chocolate" },
        ],
      },
    ],
  },
  "cozy-coffee": {
    ar: [
      {
        name: "القهوة",
        items: [
          { name: "كابتشينو", price: 4500, image: STOCK_IMAGES.coffee, description: "إسبريسو مع حليب مبخر ورغوة" },
          { name: "لاتيه", price: 5000, image: STOCK_IMAGES.coffee, description: "قهوة ناعمة مع حليب كريمي" },
          { name: "أمريكانو", price: 3500, image: STOCK_IMAGES.coffee, description: "إسبريسو مع ماء ساخن" },
        ],
      },
      {
        name: "المشروبات الباردة",
        items: [
          { name: "آيس لاتيه", price: 5500, image: STOCK_IMAGES.coffee, description: "بارد ومنعش" },
          { name: "فرابيه", price: 6000, image: STOCK_IMAGES.coffee, description: "مخفوق بالثلج" },
        ],
      },
      {
        name: "الحلويات",
        items: [
          { name: "كرواسون", price: 3500, image: STOCK_IMAGES.dessert, description: "مخبوز طازج يومياً" },
          { name: "تشيز كيك", price: 5500, image: STOCK_IMAGES.dessert, description: "كريمي وغني" },
        ],
      },
    ],
    en: [
      {
        name: "Coffee",
        items: [
          { name: "Cappuccino", price: 4.5, image: STOCK_IMAGES.coffee, description: "Espresso with steamed milk and foam" },
          { name: "Latte", price: 5, image: STOCK_IMAGES.coffee, description: "Smooth coffee with creamy milk" },
          { name: "Americano", price: 3.5, image: STOCK_IMAGES.coffee, description: "Espresso with hot water" },
        ],
      },
      {
        name: "Cold Drinks",
        items: [
          { name: "Iced Latte", price: 5.5, image: STOCK_IMAGES.coffee, description: "Chilled and refreshing" },
          { name: "Frappé", price: 6, image: STOCK_IMAGES.coffee, description: "Blended with ice" },
        ],
      },
      {
        name: "Pastries",
        items: [
          { name: "Croissant", price: 3.5, image: STOCK_IMAGES.dessert, description: "Freshly baked daily" },
          { name: "Cheesecake", price: 5.5, image: STOCK_IMAGES.dessert, description: "Rich and creamy" },
        ],
      },
    ],
  },
  "hudoo": {
    ar: [
      {
        name: "مشروبات ساخنة",
        items: [
          { name: "قهوة سوداء", price: 3500, image: STOCK_IMAGES.coffee, description: "إسبريسو نقي" },
          { name: "كابتشينو", price: 4500, image: STOCK_IMAGES.coffee, description: "إسبريسو مع حليب مبخر" },
          { name: "فلات وايت", price: 5000, image: STOCK_IMAGES.coffee, description: "إسبريسو مع رغوة ناعمة" },
          { name: "لاتيه", price: 5000, image: STOCK_IMAGES.coffee, description: "قهوة ناعمة مع حليب" },
        ],
      },
      {
        name: "مشروبات باردة",
        items: [
          { name: "آيس لاتيه", price: 5500, image: STOCK_IMAGES.coffee, description: "بارد ومنعش" },
          { name: "فرابيه", price: 6000, image: STOCK_IMAGES.coffee, description: "مخفوق بالثلج" },
        ],
      },
      {
        name: "حلويات",
        items: [
          { name: "كرواسون", price: 3500, image: STOCK_IMAGES.dessert, description: "مخبوز طازج" },
          { name: "تشيز كيك", price: 5500, image: STOCK_IMAGES.dessert, description: "كريمي وغني" },
        ],
      },
    ],
    en: [
      {
        name: "Hot Drinks",
        items: [
          { name: "Black Coffee", price: 3.5, image: STOCK_IMAGES.coffee, description: "Pure espresso" },
          { name: "Cappuccino", price: 4.5, image: STOCK_IMAGES.coffee, description: "Espresso with steamed milk" },
          { name: "Flat White", price: 5, image: STOCK_IMAGES.coffee, description: "Espresso with microfoam" },
          { name: "Latte", price: 5, image: STOCK_IMAGES.coffee, description: "Smooth coffee with milk" },
        ],
      },
      {
        name: "Cold Drinks",
        items: [
          { name: "Iced Latte", price: 5.5, image: STOCK_IMAGES.coffee, description: "Chilled and refreshing" },
          { name: "Frappé", price: 6, image: STOCK_IMAGES.coffee, description: "Blended with ice" },
        ],
      },
      {
        name: "Desserts",
        items: [
          { name: "Croissant", price: 3.5, image: STOCK_IMAGES.dessert, description: "Freshly baked" },
          { name: "Cheesecake", price: 5.5, image: STOCK_IMAGES.dessert, description: "Rich and creamy" },
        ],
      },
    ],
  },
};

function pickLocale(locale) {
  return String(locale || "ar").toLowerCase().startsWith("en") ? "en" : "ar";
}

function buildCategories(templateId, locale) {
  const lang = pickLocale(locale);
  const catalog =
    CATALOG_BY_TEMPLATE[templateId]?.[lang] ||
    CATALOG_BY_TEMPLATE["fast-food-modern"][lang];

  return catalog.map((section, catIdx) => ({
    id: `preview-cat-${templateId}-${catIdx}`,
    name: section.name,
    items: section.items.map((item, itemIdx) => ({
      id: `preview-item-${templateId}-${catIdx}-${itemIdx}`,
      name: item.name,
      description: item.description || "",
      contents: "",
      price: item.price,
      image: isSmartPlaceholderImagesEnabled() ? item.image : "",
      available: true,
      option_groups: [],
    })),
  }));
}

/**
 * Build mock menu data for template live previews.
 *
 * @param {string} templateId
 * @param {PreviewOverrides} [overrides]
 * @returns {{ menu: object; categories: object[] }}
 */
export function buildTemplatePreviewData(templateId, overrides = {}) {
  const resolvedId = resolveTemplateId(templateId);
  const lang = pickLocale(overrides.locale);
  const defaultName =
    overrides.menuName?.trim() ||
    RESTAURANT_NAMES[resolvedId]?.[lang] ||
    RESTAURANT_NAMES["fast-food-modern"][lang];

  const primaryColor = overrides.primaryColor || undefined;
  const palette = primaryColor ? deriveFromPrimary(primaryColor) : null;

  const userSettings = {
    ...(palette
      ? {
          primaryColor: palette.primary,
          secondaryColor: palette.secondary,
          accentColor: palette.accent,
        }
      : {}),
    logo: overrides.logo || DEFAULT_LOGO,
    cover: overrides.cover || DEFAULT_COVER,
    motion: "off",
    accepting_orders: true,
    languages: {
      enabled: ["ar", "en", "ku"],
      default: lang === "en" ? "en" : "ar",
      primary: lang === "en" ? "en" : "ar",
      showSwitcher: true,
    },
    extras: {
      pageLoader: { enabled: false },
      restaurantLocation: lang === "ar" ? "بغداد، العراق" : "Baghdad, Iraq",
      contactPhone: "+964 770 123 4567",
    },
  };

  const merged = normalizeMenuSettings(
    mergeWithTemplateDefaults(resolvedId, userSettings),
  );

  // Ensure page loader is disabled even when template defaults enable it
  merged.extras = {
    ...(merged.extras && typeof merged.extras === "object" ? merged.extras : {}),
    pageLoader: { ...(merged.extras?.pageLoader || {}), enabled: false },
  };

  return {
    menu: {
      id: `preview-${resolvedId}`,
      name: defaultName,
      slug: "preview",
      phone: "+9647701234567",
      whatsapp: "+9647701234567",
      template: resolvedId,
      mode: "online",
      settings: merged,
      accepting_orders: true,
    },
    categories: buildCategories(resolvedId, lang),
  };
}

/**
 * Preview settings override for MenuRenderer draftSettingsOnly mode.
 *
 * @param {string} templateId
 * @param {PreviewOverrides} [overrides]
 */
export function buildTemplatePreviewSettings(templateId, overrides = {}) {
  const { menu } = buildTemplatePreviewData(templateId, overrides);
  return menu.settings;
}
