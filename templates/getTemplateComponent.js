import MinimalTemplate from "./minimal/Template";
import ModernTemplate from "./modern/Template";
import LuxuryTemplate from "./luxury/Template";
import StreetFoodTemplate from "./street-food/Template";
import CoffeeTemplate from "./coffee/Template";
import SpaceTemplate from "./space/Template";

export function getTemplateComponent(templateName) {
  const key = String(templateName || "").trim().toLowerCase();
  if (key === "minimal") return MinimalTemplate;
  if (key === "luxury") return LuxuryTemplate;
  if (key === "street-food" || key === "streetfood") return StreetFoodTemplate;
  if (key === "coffee" || key === "cozy-cafe" || key === "cozycafe") return CoffeeTemplate;
  if (key === "space" || key === "futuristic" || key === "space-experience") return SpaceTemplate;
  // default → modern (includes `classic` wizard id)
  return ModernTemplate;
}

