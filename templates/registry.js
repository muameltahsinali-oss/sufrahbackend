/**
 * Tawlah Template Registry — single source of truth for every template.
 *
 * Metadata lives in `registryMeta.js` (server-safe). React components are
 * attached here for client rendering only.
 */

import MarketplaceModernTemplate from "./marketplace-modern/Template";
import FastFoodModernTemplate from "./fast-food-modern/TemplateMain";
import FreshBistroTemplate from "./fresh-bistro/Template";
import ProductOrbitTemplate from "./product-orbit/Template";
import MoodyFoodTemplate from "./moody-food/Template";
import CozyCoffeeTemplate from "./cozy-coffee/Template";
import SocialStoryTemplate from "./social-story/Template";
import DishEditorialTemplate from "./dish-editorial/Template";
import ClayRevealTemplate from "./clay-reveal/Template";
import BentoCafeTemplate from "./bento-cafe/Template";
import MallBrowseTemplate from "./mall-browse/Template";
import {
  DEFAULT_TEMPLATE_ID,
  TEMPLATE_REGISTRY_META,
  getMenuContentEditableFields,
  listPublishedTemplateIds,
  listTemplateIds,
  resolveTemplateId,
  templatesAllowedForPlan,
} from "./registryMeta";

export {
  DEFAULT_TEMPLATE_ID,
  getMenuContentEditableFields,
  listPublishedTemplateIds,
  listTemplateIds,
  resolveTemplateId,
  templatesAllowedForPlan,
};

const TEMPLATE_COMPONENTS = {
  "marketplace-modern": MarketplaceModernTemplate,
  "fast-food-modern": FastFoodModernTemplate,
  "fresh-bistro": FreshBistroTemplate,
  "product-orbit": ProductOrbitTemplate,
  "moody-food": MoodyFoodTemplate,
  "cozy-coffee": CozyCoffeeTemplate,
  "social-story": SocialStoryTemplate,
  "dish-editorial": DishEditorialTemplate,
  "clay-reveal": ClayRevealTemplate,
  "bento-cafe": BentoCafeTemplate,
  "mall-browse": MallBrowseTemplate,
};

/** @type {import('./_shared/propsContract').TemplateRegistryEntry[]} */
export const TEMPLATE_REGISTRY = TEMPLATE_REGISTRY_META.map((entry) => ({
  ...entry,
  component: TEMPLATE_COMPONENTS[entry.id],
}));

/**
 * @param {string|null|undefined} id
 * @returns {import('./_shared/propsContract').TemplateRegistryEntry}
 */
export function getTemplateEntry(id) {
  const canonical = resolveTemplateId(id);
  const found = TEMPLATE_REGISTRY.find((t) => t.id === canonical);
  if (found) return found;
  return TEMPLATE_REGISTRY.find((t) => t.id === DEFAULT_TEMPLATE_ID) ?? TEMPLATE_REGISTRY[0];
}
