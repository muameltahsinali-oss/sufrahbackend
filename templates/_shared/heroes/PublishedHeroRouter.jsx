"use client";

import BakeryHero from "./published/BakeryHero";
import ClayRevealHero from "./published/ClayRevealHero";
import DishEditorialHero from "./published/DishEditorialHero";
import FastFoodModernHero from "./published/FastFoodModernHero";
import LuxuryEliteHero from "./published/LuxuryEliteHero";
import PizzaItalianHero from "./published/PizzaItalianHero";
import UniversalHero from "./published/UniversalHero";
import MenuHero from "../parts/MenuHero";

const PUBLISHED_HERO_IDS = new Set([
  "universal",
  "fast-food-modern",
  "clay-reveal",
  "dish-editorial",
  "bakery",
  "luxury-elite",
  "pizza-italian",
]);

export function isPublishedHeroTemplate(templateId) {
  return PUBLISHED_HERO_IDS.has(String(templateId || "").toLowerCase());
}

export default function PublishedHeroRouter(props) {
  const id = String(props?.templateId || "").toLowerCase();
  if (id === "universal") return <UniversalHero {...props} />;
  if (id === "fast-food-modern") return <FastFoodModernHero {...props} />;
  if (id === "clay-reveal") return <ClayRevealHero {...props} />;
  if (id === "dish-editorial") return <DishEditorialHero {...props} />;
  if (id === "bakery") return <BakeryHero {...props} />;
  if (id === "luxury-elite") return <LuxuryEliteHero {...props} />;
  if (id === "pizza-italian") return <PizzaItalianHero {...props} />;
  return <MenuHero {...props} />;
}
