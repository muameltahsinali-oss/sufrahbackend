"use client";

import FastFoodModernHero from "./published/FastFoodModernHero";
import MenuHero from "../parts/MenuHero";

const PUBLISHED_HERO_IDS = new Set([
  "fast-food-modern",
  "universal",
  "minimal",
  "modern",
  "classic",
  "default",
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
  return <MenuHero {...props} />;
}
