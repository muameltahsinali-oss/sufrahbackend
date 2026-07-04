"use client";

import FastFoodModernHero from "./published/FastFoodModernHero";
import ClayRevealHero from "./published/ClayRevealHero";
import DishEditorialHero from "./published/DishEditorialHero";
import MenuHero from "../parts/MenuHero";

const PUBLISHED_HERO_IDS = new Set([
  "fast-food-modern",
  "universal",
  "minimal",
  "modern",
  "classic",
  "default",
  "clay-reveal",
  "dish-editorial",
]);

export function isPublishedHeroTemplate(templateId) {
  return PUBLISHED_HERO_IDS.has(String(templateId || "").toLowerCase());
}

export default function PublishedHeroRouter(props) {
  const id = String(props?.templateId || "").toLowerCase();
  // All legacy aliases resolve to fast-food-modern
  if (id === "fast-food-modern" || id === "universal" || id === "minimal" || id === "modern" || id === "classic" || id === "default") {
    return <FastFoodModernHero {...props} />;
  }
  if (id === "clay-reveal") {
    return <ClayRevealHero {...props} />;
  }
  if (id === "dish-editorial") {
    return <DishEditorialHero {...props} />;
  }
  return <MenuHero {...props} />;
}
