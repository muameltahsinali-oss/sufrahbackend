/** Minimal default sections — hero, categories, footer only (editor may add banner/featured). */
export const SOLID_SECTIONS = [
  { id: "hero", type: "hero", enabled: true },
  { id: "categories", type: "categories", enabled: true },
  { id: "footer", type: "footer", enabled: true },
];

/** Bottom bar: menu, about, reviews, cart. */
export const STANDARD_BOTTOM_NAV = {
  enabled: true,
  style: "floating",
  items: [
    { id: "menu", label: "القائمة", target: "categories", icon: "menu", enabled: true },
    { id: "about", label: "عن المطعم", target: "about", icon: "info", enabled: true },
    { id: "reviews", label: "التقييمات", target: "reviews", icon: "star", enabled: true },
    { id: "cart", label: "السلة", target: "cart", icon: "cart", enabled: true },
  ],
};

/** Dish editorial bottom bar: home, search, cart, restaurant. */
export const DISH_EDITORIAL_BOTTOM_NAV = {
  enabled: true,
  style: "editorial",
  items: [
    { id: "home", label: "الرئيسية", target: "hero", icon: "home", enabled: true },
    { id: "search", label: "بحث", target: "search", icon: "search", enabled: true },
    { id: "cart", label: "السلة", target: "cart", icon: "cart", enabled: true },
    { id: "restaurant", label: "المطعم", target: "about", icon: "store", enabled: true },
  ],
};
