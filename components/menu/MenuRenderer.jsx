"use client";

import { memo, useEffect, useRef } from "react";
import MinimalTemplate from "../../templates/minimal/Template";
import ModernTemplate from "../../templates/modern/Template";
import LuxuryTemplate from "../../templates/luxury/Template";
import StreetFoodTemplate from "../../templates/street-food/Template";
import CoffeeTemplate from "../../templates/coffee/Template";
import CoffeePremiumTemplate from "../../templates/coffee-premium/Template";
import SpaceTemplate from "../../templates/space/Template";
import { normalizeMenuSettings, themeStyleFromSettings } from "../../lib/menuSettings";
import { useOrderRuntime } from "./useOrderRuntime";
import CheckoutModal from "./CheckoutModal";
import FloatingCartButton from "./FloatingCartButton";
import ItemCustomizeSheet from "./ItemCustomizeSheet";
import { useLocaleStore } from "../../store/localeStore";
import TemplateRatingCard from "./TemplateRatingCard";

function MenuRendererInner({ data, previewTemplate, previewSettings, builder, draftSettingsOnly, hideChrome, previewMode }) {
  const menu = data?.menu || null;
  const categories = data?.categories || [];

  const templateName = String(previewTemplate || menu?.template || "modern").trim().toLowerCase();
  const override = previewSettings && typeof previewSettings === "object" ? previewSettings : {};
  const base = menu?.settings && typeof menu.settings === "object" ? menu.settings : {};
  const mergedSettings = normalizeMenuSettings(draftSettingsOnly ? override : { ...base, ...override });
  const theme = themeStyleFromSettings(mergedSettings);
  const runtime = useOrderRuntime({ menu, categories, lightweight: Boolean(previewMode) });
  const setLocale = useLocaleStore((s) => s.setLocale);
  const previousLocaleRef = useRef(null);

  const motionOff = theme?.settings?.motion === "off";
  const tplTransition = String(theme?.settings?.templateTransition || "fade").toLowerCase();
  const speed = String(theme?.settings?.animationSpeed || "normal").toLowerCase();
  const dur = speed === "fast" ? 160 : speed === "slow" ? 320 : 220;
  const colorScheme = String(theme?.settings?.colorScheme || "");
  const transitionKey = `${templateName}:${colorScheme}`;

  useEffect(() => {
    if (builder || hideChrome) return undefined;
    previousLocaleRef.current = useLocaleStore.getState().locale === "ar" ? "ar" : "en";
    setLocale("ar");
    return () => {
      setLocale(previousLocaleRef.current === "ar" ? "ar" : "en");
    };
  }, [builder, hideChrome, setLocale]);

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
    ) : templateName === "coffee-premium" || templateName === "coffeepremium" ? (
      <CoffeePremiumTemplate {...templateProps} />
    ) : templateName === "space" || templateName === "futuristic" || templateName === "space-experience" ? (
      <SpaceTemplate {...templateProps} />
    ) : (
      <ModernTemplate {...templateProps} />
    );

  return (
    <div
      style={{
        ...theme.cssVars,
        fontFamily: theme.fontFamily,
        "--safrah-tpl-dur": `${dur}ms`,
      }}
    >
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
      {!hideChrome ? <CheckoutModal runtime={runtime} /> : null}
      {!hideChrome ? <TemplateRatingCard menuId={menu?.id} variant={templateName} /> : null}
      {!hideChrome ? (
        <ItemCustomizeSheet
          open={runtime.customizeOpen}
          item={runtime.customizingItem}
          runtime={runtime}
          onClose={runtime.closeCustomize}
        />
      ) : null}
      {!hideChrome ? <FloatingCartButton runtime={runtime} alwaysVisible={streetFood} variant={spaceTemplate ? "space" : "default"} /> : null}
    </div>
  );
}

const MenuRenderer = memo(MenuRendererInner, (prev, next) => {
  if (prev.data !== next.data) return false;
  if (prev.builder !== next.builder) return false;
  if (prev.hideChrome !== next.hideChrome) return false;
  if (prev.previewMode !== next.previewMode) return false;
  if (prev.previewTemplate !== next.previewTemplate) return false;
  if (prev.draftSettingsOnly !== next.draftSettingsOnly) return false;
  return prev.previewSettings === next.previewSettings;
});

export default MenuRenderer;

