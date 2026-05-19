"use client";

import BakeryHero from "./published/BakeryHero";
import ClayRevealHero from "./published/ClayRevealHero";
import DishEditorialHero from "./published/DishEditorialHero";
import FastFoodModernHero from "./published/FastFoodModernHero";
import LuxuryEliteHero from "./published/LuxuryEliteHero";
import MenuHero from "../parts/MenuHero";

export default function PublishedHeroRouter(props) {
  const id = String(props?.templateId || "").toLowerCase();
  if (id === "fast-food-modern") return <FastFoodModernHero {...props} />;
  if (id === "clay-reveal") return <ClayRevealHero {...props} />;
  if (id === "dish-editorial") return <DishEditorialHero {...props} />;
  if (id === "bakery") return <BakeryHero {...props} />;
  if (id === "luxury-elite") return <LuxuryEliteHero {...props} />;
  return <MenuHero {...props} />;
}
