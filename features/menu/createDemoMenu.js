import { menuApi } from "./menu.api";
import { deriveFromPrimary } from "../../lib/safrahPalette";

const DEMO_TAG = "instant-demo-v1";

const CATEGORY_NAMES = ["Burgers", "Drinks", "Specials"];

const DEMO_ITEMS = [
  { category: "Burgers", name: "Classic Burger", price: 8.5, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80" },
  { category: "Burgers", name: "Cheese Smash", price: 9.5, image: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=800&q=80" },
  { category: "Burgers", name: "BBQ Double", price: 11.0, image: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80" },
  { category: "Drinks", name: "Lemon Mint", price: 3.0, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80" },
  { category: "Drinks", name: "Iced Cola", price: 2.0, image: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=800&q=80" },
  { category: "Drinks", name: "Cold Brew", price: 3.8, image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80" },
  { category: "Specials", name: "Loaded Fries", price: 5.5, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80" },
  { category: "Specials", name: "Mini Sliders", price: 7.2, image: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80" },
];

export async function seedDemoCatalogForMenu(menuId) {
  if (!menuId) return;
  const categoriesByName = new Map();
  for (const categoryName of CATEGORY_NAMES) {
    const categoryJson = await menuApi.createCategory(menuId, { name: categoryName });
    if (categoryJson?.data?.id) categoriesByName.set(categoryName, categoryJson.data.id);
  }

  for (const item of DEMO_ITEMS) {
    const categoryId = categoriesByName.get(item.category);
    if (!categoryId) continue;
    await menuApi.createItem(menuId, {
      category_id: categoryId,
      name: item.name,
      price: item.price,
      image: item.image,
      available: true,
    });
  }
}

function detectRestaurantType(user) {
  const raw = `${user?.name || ""} ${user?.email || ""} ${user?.restaurantType || ""}`.toLowerCase();
  if (!raw.trim()) return "";
  if (raw.includes("coffee") || raw.includes("cafe")) return "cafe-modern";
  if (raw.includes("burger") || raw.includes("fast") || raw.includes("street")) return "fast-food";
  if (raw.includes("pizza") || raw.includes("italian")) return "pizza-italian";
  if (raw.includes("bakery") || raw.includes("pastry")) return "bakery";
  return "";
}

function chooseTemplate(user) {
  return detectRestaurantType(user) || "fast-food-modern";
}

function buildPrimaryColor(template) {
  if (template === "fast-food") return "#E11D48";
  if (template === "cafe-modern") return "#6F4E37";
  if (template === "pizza-italian") return "#B91C1C";
  if (template === "bakery") return "#D97706";
  return "#111827";
}

export async function createDemoMenu(user) {
  const template = chooseTemplate(user);
  const primaryColor = buildPrimaryColor(template);
  const palette = deriveFromPrimary(primaryColor);

  const settings = {
    isDemo: true,
    demoTag: DEMO_TAG,
    primaryColor: palette.primary,
    secondaryColor: palette.secondary,
    accentColor: palette.accent,
  };

  let menuId = null;
  try {
    const created = await menuApi.createMenu({
      name: "Your Menu",
      template,
      settings,
    });

    const menu = created?.data;
    if (!menu?.id) throw new Error("Failed to create demo menu.");
    menuId = menu.id;

    await seedDemoCatalogForMenu(menu.id);

    return {
      ...menu,
      settings: {
        ...(menu.settings && typeof menu.settings === "object" ? menu.settings : {}),
        ...settings,
      },
    };
  } catch (error) {
    if (menuId) {
      try {
        await menuApi.deleteMenu(menuId);
      } catch {
        // ignore rollback failure
      }
    }
    throw error;
  }
}
