"use client";

import { memo } from "react";
import MinimalTemplate from "../../templates/minimal/Template";
import ModernTemplate from "../../templates/modern/Template";
import LuxuryTemplate from "../../templates/luxury/Template";
import StreetFoodTemplate from "../../templates/street-food/Template";
import CoffeeTemplate from "../../templates/coffee/Template";
import SpaceTemplate from "../../templates/space/Template";
import { normalizeMenuSettings, themeStyleFromSettings } from "../../lib/menuSettings";
import { useOrderRuntime } from "./useOrderRuntime";
import CheckoutModal from "./CheckoutModal";
import FloatingCartButton from "./FloatingCartButton";
import { LanguageToggle } from "../ui/LanguageToggle";
import { cn } from "../ui/cn";

function MenuRendererInner({ data, previewTemplate, previewSettings, builder, draftSettingsOnly, hideChrome }) {
  const menu = data?.menu || null;
  const categories = data?.categories || [];

  const templateName = String(previewTemplate || menu?.template || "modern").trim().toLowerCase();
  const override = previewSettings && typeof previewSettings === "object" ? previewSettings : {};
  const base = menu?.settings && typeof menu.settings === "object" ? menu.settings : {};
  const mergedSettings = normalizeMenuSettings(draftSettingsOnly ? override : { ...base, ...override });
  const theme = themeStyleFromSettings(mergedSettings);
  const runtime = useOrderRuntime({ menu, categories });

  const motionOff = theme?.settings?.motion === "off";
  const tplTransition = String(theme?.settings?.templateTransition || "fade").toLowerCase();
  const speed = String(theme?.settings?.animationSpeed || "normal").toLowerCase();
  const dur = speed === "fast" ? 160 : speed === "slow" ? 320 : 220;
  const colorScheme = String(theme?.settings?.colorScheme || "");
  const transitionKey = `${templateName}:${colorScheme}`;

  if (!menu) return null;

  const streetFood = templateName === "street-food" || templateName === "streetfood";
  const spaceTemplate = templateName === "space" || templateName === "futuristic" || templateName === "space-experience";
  const templateProps = { menu, categories, settings: theme.settings, runtime, builder };
  const renderedTemplate =
    templateName === "minimal" ? (
      <MinimalTemplate {...templateProps} />
    ) : templateName === "luxury" ? (
      <LuxuryTemplate {...templateProps} />
    ) : templateName === "street-food" || templateName === "streetfood" ? (
      <StreetFoodTemplate {...templateProps} />
    ) : templateName === "coffee" || templateName === "cozy-cafe" || templateName === "cozycafe" ? (
      <CoffeeTemplate {...templateProps} />
    ) : templateName === "space" || templateName === "futuristic" || templateName === "space-experience" ? (
      <SpaceTemplate {...templateProps} />
    ) : (
      <ModernTemplate {...templateProps} />
    );

  return (
    <div
      className={cn(theme?.settings?.colorScheme === "dark" || streetFood || spaceTemplate ? "dark" : "")}
      style={{
        ...theme.cssVars,
        fontFamily: theme.fontFamily,
        "--safrah-tpl-dur": `${dur}ms`,
      }}
    >
      {!builder && !hideChrome ? (
        <div className="pointer-events-auto fixed end-3 top-3 z-[60] max-w-[calc(100%-1.5rem)] rounded-xl border border-zinc-200/80 bg-white/90 p-0.5 shadow-lg backdrop-blur-sm dark:border-white/15 dark:bg-zinc-950/90">
          <LanguageToggle className="border-0 bg-transparent" />
        </div>
      ) : null}
      <div
        className="safrah-anim"
        data-motion={motionOff ? "off" : "on"}
      >
        <div
          key={transitionKey}
          className={!motionOff && tplTransition === "fade" ? "safrah-template-enter" : ""}
        >
          {renderedTemplate}
        </div>
      </div>
      <CheckoutModal runtime={runtime} />
      <FloatingCartButton runtime={runtime} alwaysVisible={streetFood} variant={spaceTemplate ? "space" : "default"} />
    </div>
  );
}

function previewSig(previewTemplate, previewSettings, draftSettingsOnly) {
  return JSON.stringify({
    previewTemplate,
    previewSettings,
    draftSettingsOnly,
  });
}

const MenuRenderer = memo(MenuRendererInner, (prev, next) => {
  if (prev.data !== next.data) return false;
  if (prev.builder !== next.builder) return false;
  if (prev.hideChrome !== next.hideChrome) return false;
  if (prev.previewTemplate !== next.previewTemplate) return false;
  if (prev.draftSettingsOnly !== next.draftSettingsOnly) return false;
  return previewSig(prev.previewTemplate, prev.previewSettings, prev.draftSettingsOnly) ===
    previewSig(next.previewTemplate, next.previewSettings, next.draftSettingsOnly);
});

export default MenuRenderer;

