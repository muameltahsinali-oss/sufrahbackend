/**
 * Platform media-library icon catalog (mixed: Twemoji raster + Lucide line PNG).
 * URLs verified for HTTP 200 before seeding. MIT / CC-BY Twemoji.
 */

const TWEMOJI = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72";

/** @param {string} codePoint hex codepoint(s), e.g. "1f354" or "1f1fa-1f1f8" */
function twemoji(codePoint) {
  return `${TWEMOJI}/${codePoint}.png`;
}

/** Lucide line icon via Iconify SVG (rasterized to PNG in seed script). */
function lucide(name) {
  return `https://api.iconify.design/lucide/${name}.svg?width=128&height=128&color=%23374151`;
}

/** @typedef {"emoji"|"line"} IconStyle */

/**
 * @type {Array<{
 *   key: string,
 *   style: IconStyle,
 *   label_en: string,
 *   label_ar: string,
 *   tags: string[],
 *   url: string,
 *   group_key?: string,
 * }>}
 */
export const LIBRARY_ICONS = [
  // —— Emoji layer (food & drinks) ——
  { key: "emoji_burger", style: "emoji", label_en: "Burger", label_ar: "برغر", tags: ["burger", "fast_food", "emoji"], url: twemoji("1f354"), group_key: "emoji" },
  { key: "emoji_pizza", style: "emoji", label_en: "Pizza", label_ar: "بيتزا", tags: ["pizza", "fast_food", "emoji"], url: twemoji("1f355"), group_key: "emoji" },
  { key: "emoji_coffee", style: "emoji", label_en: "Coffee", label_ar: "قهوة", tags: ["coffee", "drink", "emoji"], url: twemoji("2615"), group_key: "emoji" },
  { key: "emoji_tea", style: "emoji", label_en: "Tea Cup", label_ar: "شاي", tags: ["tea", "drink", "emoji"], url: twemoji("1f375"), group_key: "emoji" },
  { key: "emoji_fries", style: "emoji", label_en: "French Fries", label_ar: "بطاطا مقلية", tags: ["fries", "side", "emoji"], url: twemoji("1f35f"), group_key: "emoji" },
  { key: "emoji_salad", style: "emoji", label_en: "Green Salad", label_ar: "سلطة", tags: ["salad", "healthy", "emoji"], url: twemoji("1f957"), group_key: "emoji" },
  { key: "emoji_ice_cream", style: "emoji", label_en: "Ice Cream", label_ar: "آيس كريم", tags: ["ice_cream", "dessert", "emoji"], url: twemoji("1f366"), group_key: "emoji" },
  { key: "emoji_flatbread", style: "emoji", label_en: "Stuffed Flatbread", label_ar: "شاورما", tags: ["shawarma", "wrap", "emoji"], url: twemoji("1f959"), group_key: "emoji" },
  { key: "emoji_juice", style: "emoji", label_en: "Bubble Tea", label_ar: "عصير", tags: ["juice", "drink", "emoji"], url: twemoji("1f9c3"), group_key: "emoji" },
  { key: "emoji_water", style: "emoji", label_en: "Droplet", label_ar: "ماء", tags: ["water", "drink", "emoji"], url: twemoji("1f4a7"), group_key: "emoji" },
  { key: "emoji_cake", style: "emoji", label_en: "Shortcake", label_ar: "كيك", tags: ["cake", "dessert", "emoji"], url: twemoji("1f370"), group_key: "emoji" },
  { key: "emoji_chicken", style: "emoji", label_en: "Poultry Leg", label_ar: "دجاج", tags: ["chicken", "grill", "emoji"], url: twemoji("1f357"), group_key: "emoji" },
  { key: "emoji_fish", style: "emoji", label_en: "Fish", label_ar: "سمك", tags: ["fish", "seafood", "emoji"], url: twemoji("1f41f"), group_key: "emoji" },
  { key: "emoji_rice", style: "emoji", label_en: "Rice Bowl", label_ar: "أرز", tags: ["rice", "main", "emoji"], url: twemoji("1f35a"), group_key: "emoji" },
  { key: "emoji_pasta", style: "emoji", label_en: "Spaghetti", label_ar: "معكرونة", tags: ["pasta", "main", "emoji"], url: twemoji("1f35d"), group_key: "emoji" },
  { key: "emoji_soda", style: "emoji", label_en: "Cup With Straw", label_ar: "مشروب غازي", tags: ["soda", "cola", "drink", "emoji"], url: twemoji("1f964"), group_key: "emoji" },
  { key: "emoji_apple", style: "emoji", label_en: "Red Apple", label_ar: "فواكه", tags: ["fruit", "healthy", "emoji"], url: twemoji("1f34e"), group_key: "emoji" },
  { key: "emoji_soup", style: "emoji", label_en: "Pot of Food", label_ar: "شوربة", tags: ["soup", "main", "emoji"], url: twemoji("1f372"), group_key: "emoji" },
  { key: "emoji_sandwich", style: "emoji", label_en: "Sandwich", label_ar: "ساندويتش", tags: ["sandwich", "fast_food", "emoji"], url: twemoji("1f96a"), group_key: "emoji" },
  { key: "emoji_steak", style: "emoji", label_en: "Cut of Meat", label_ar: "لحم", tags: ["meat", "grill", "emoji"], url: twemoji("1f969"), group_key: "emoji" },

  // —— Line layer (badges & operations) ——
  { key: "line_spicy", style: "line", label_en: "Spicy", label_ar: "حار", tags: ["spicy", "hot", "badge"], url: lucide("flame"), group_key: "line" },
  { key: "line_vegan", style: "line", label_en: "Vegan", label_ar: "نباتي", tags: ["vegan", "plant", "badge"], url: lucide("leaf"), group_key: "line" },
  { key: "line_vegetarian", style: "line", label_en: "Vegetarian", label_ar: "خضار", tags: ["vegetarian", "plant", "badge"], url: lucide("carrot"), group_key: "line" },
  { key: "line_halal", style: "line", label_en: "Halal", label_ar: "حلال", tags: ["halal", "badge"], url: lucide("badge-check"), group_key: "line" },
  { key: "line_gluten_free", style: "line", label_en: "Gluten Free", label_ar: "خالي من الغلوتين", tags: ["gluten_free", "badge"], url: lucide("wheat-off"), group_key: "line" },
  { key: "line_bestseller", style: "line", label_en: "Bestseller", label_ar: "الأكثر طلباً", tags: ["bestseller", "popular", "badge"], url: lucide("trophy"), group_key: "line" },
  { key: "line_new", style: "line", label_en: "New", label_ar: "جديد", tags: ["new", "badge"], url: lucide("sparkles"), group_key: "line" },
  { key: "line_offer", style: "line", label_en: "Offer", label_ar: "عرض", tags: ["offer", "discount", "badge"], url: lucide("percent"), group_key: "line" },
  { key: "line_delivery", style: "line", label_en: "Delivery", label_ar: "توصيل", tags: ["delivery", "service"], url: lucide("truck"), group_key: "line" },
  { key: "line_takeaway", style: "line", label_en: "Takeaway", label_ar: "سفري", tags: ["takeaway", "service"], url: lucide("shopping-bag"), group_key: "line" },
  { key: "line_kids", style: "line", label_en: "Kids", label_ar: "أطفال", tags: ["kids", "family", "badge"], url: lucide("baby"), group_key: "line" },
  { key: "line_sugar_free", style: "line", label_en: "Sugar Free", label_ar: "بدون سكر", tags: ["sugar_free", "badge"], url: lucide("candy-off"), group_key: "line" },
  { key: "line_limited", style: "line", label_en: "Limited Time", label_ar: "لفترة محدودة", tags: ["limited", "badge"], url: lucide("clock"), group_key: "line" },
  { key: "line_combo", style: "line", label_en: "Combo Meal", label_ar: "وجبة كومبو", tags: ["combo", "meal", "badge"], url: lucide("layers"), group_key: "line" },
  { key: "line_breakfast", style: "line", label_en: "Breakfast", label_ar: "فطور", tags: ["breakfast", "meal"], url: lucide("sunrise"), group_key: "line" },
  { key: "line_lunch", style: "line", label_en: "Lunch", label_ar: "غداء", tags: ["lunch", "meal"], url: lucide("sun"), group_key: "line" },
  { key: "line_dinner", style: "line", label_en: "Dinner", label_ar: "عشاء", tags: ["dinner", "meal"], url: lucide("moon"), group_key: "line" },
  { key: "line_dessert", style: "line", label_en: "Dessert", label_ar: "حلويات", tags: ["dessert", "badge"], url: lucide("cake-slice"), group_key: "line" },
  { key: "line_drink", style: "line", label_en: "Drink", label_ar: "مشروب", tags: ["drink", "badge"], url: lucide("cup-soda"), group_key: "line" },
  { key: "line_popular", style: "line", label_en: "Trending", label_ar: "رائج", tags: ["popular", "trending", "badge"], url: lucide("trending-up"), group_key: "line" },
  { key: "line_chef", style: "line", label_en: "Chef Special", label_ar: "اختيار الشيف", tags: ["chef", "special", "badge"], url: lucide("chef-hat"), group_key: "line" },
  { key: "line_hot", style: "line", label_en: "Served Hot", label_ar: "ساخن", tags: ["hot", "temperature"], url: lucide("thermometer-sun"), group_key: "line" },
  { key: "line_cold", style: "line", label_en: "Served Cold", label_ar: "بارد", tags: ["cold", "temperature"], url: lucide("snowflake"), group_key: "line" },
  { key: "line_organic", style: "line", label_en: "Organic", label_ar: "عضوي", tags: ["organic", "healthy", "badge"], url: lucide("sprout"), group_key: "line" },
  { key: "line_utensils", style: "line", label_en: "Side Dish", label_ar: "طبق جانبي", tags: ["side", "utensils"], url: lucide("utensils"), group_key: "line" },
];
