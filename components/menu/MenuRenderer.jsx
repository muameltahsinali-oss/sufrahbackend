"use client";

import { memo, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { getTemplateEntry, resolveTemplateId } from "../../templates/registry";
import { mergeWithTemplateDefaults, normalizeMenuSettings, themeStyleFromSettings } from "../../lib/menuSettings";
import { useOrderRuntime } from "./useOrderRuntime";
import { useAnalyticsTracker } from "./useAnalyticsTracker";
import CheckoutModal from "./CheckoutModal";
import FloatingCartButton from "./FloatingCartButton";
import ItemDetailModal from "./ItemDetailModal";
import TemplateRatingCard from "./TemplateRatingCard";
import { readStoredAssetRef, resolveAssetUrl } from "../../lib/api/assetUrl";
import { resolveMenuCategoriesImages } from "../../lib/ai/placeholderImages.shared";
import { normalizePublicMenuItem } from "../../lib/menu/itemAvailability";
import { localizeMenuPayload } from "../../lib/menu/localizeContent";
import { normalizeMenuLanguages } from "../../lib/menu/languages";
import { useGuestMenuLocale } from "../../lib/menu/useGuestMenuLocale";
import PageLoaderHost from "./PageLoaderHost";
import ExperienceRenderer from "./ExperienceRenderer";
import ItemCustomizePage from "./ItemCustomizePage";
import CartPage from "./CartPage";
import TrackingPage from "./TrackingPage";
import RatingsPage from "./RatingsPage";
import AboutPage from "./AboutPage";
import BottomNavigationBar from "../mall/BottomNavigationBar";
import MallThemeStyles from "../mall/MallThemeStyles";
import ClosedRestaurantBanner from "./ClosedRestaurantBanner";
import PublicMenuLanguageToggle from "./PublicMenuLanguageToggle";
import { useLocaleStore } from "../../store/localeStore";

function MenuRendererInner({ data, previewTemplate, previewMallSlug, previewSettings, builder, draftSettingsOnly, hideChrome, previewMode }) {
  const normalizedData = useMemo(() => {
    const menuRaw = data?.menu || null;
    const categoriesRaw = Array.isArray(data?.categories) ? data.categories : [];
    if (!menuRaw) return { menu: null, categories: categoriesRaw };
    const baseSettings =
      menuRaw?.settings && typeof menuRaw.settings === "object" ? menuRaw.settings : {};
    const menu = {
      ...menuRaw,
      settings: {
        ...baseSettings,
        logo: resolveAssetUrl(readStoredAssetRef(baseSettings.logo) || baseSettings.logo),
        cover: resolveAssetUrl(readStoredAssetRef(baseSettings.cover) || baseSettings.cover),
      },
    };
    const categoriesPrepared = categoriesRaw.map((category) => {
      const storedImage = readStoredAssetRef(category?.image) || String(category?.image ?? "").trim();
      return {
        ...category,
        image: resolveAssetUrl(storedImage) || storedImage,
        items: Array.isArray(category?.items)
          ? category.items.map((item) => ({
              ...item,
              image: resolveAssetUrl(item?.image),
            }))
          : [],
      };
    });
    const categories = resolveMenuCategoriesImages(categoriesPrepared, {
      logoUrl: menu.settings?.logo || "",
    }).map((category) => ({
      ...category,
      items: (category.items ?? []).map((item) => normalizePublicMenuItem(item)),
    }));
    return { menu, categories };
  }, [data]);
  const menu = normalizedData.menu;
  const categoriesRaw = normalizedData.categories;
  const guestLocale = useLocaleStore((s) => s.locale);

  const { menu: displayMenu, categories } = useMemo(
    () => localizeMenuPayload({ menu, categories: categoriesRaw }, guestLocale),
    [menu, categoriesRaw, guestLocale],
  );

  const searchParams = useSearchParams();
  const mallSlug = previewMallSlug || searchParams?.get("mall") || menu?.mall?.slug || "";
  const isMallMode = Boolean(menu?.is_mall_mode || mallSlug);
  const themeColor = menu?.mall?.settings?.theme_color || menu?.mall?.settings?.themeColor;

  const mallTemplate = menu?.mall?.settings?.template || "mall-browse";
  const requestedTemplate = mallSlug
    ? mallTemplate
    : String(previewTemplate || menu?.template || "").trim();
  const resolvedId = resolveTemplateId(requestedTemplate);
  const entry = getTemplateEntry(resolvedId);
  const TemplateComponent = entry.component;

  const merged = useMemo(() => {
    const override =
      previewSettings && typeof previewSettings === "object" ? previewSettings : {};
    const base =
      menu?.settings && typeof menu.settings === "object" ? menu.settings : {};
    const raw = draftSettingsOnly ? override : { ...base, ...override };
    const withTemplateDefaults = mergeWithTemplateDefaults(resolvedId, raw);
    return normalizeMenuSettings(withTemplateDefaults);
  }, [draftSettingsOnly, previewSettings, menu, resolvedId]);

  const theme = themeStyleFromSettings(merged);
  const runtimeMenu = useMemo(() => {
    if (!displayMenu) return displayMenu;
    if (!draftSettingsOnly || !previewSettings) return displayMenu;
    return { ...displayMenu, settings: merged };
  }, [displayMenu, draftSettingsOnly, previewSettings, merged]);
  const runtime = useOrderRuntime({
    menu: runtimeMenu,
    categories,
    lightweight: Boolean(previewMode),
    mallSlug,
  });
  
  useAnalyticsTracker(menu?.id, hideChrome, previewMode);

  const menuLanguages = useMemo(
    () => normalizeMenuLanguages(theme.settings?.languages),
    [theme.settings?.languages],
  );
  useGuestMenuLocale(displayMenu?.id ?? menu?.id, menuLanguages);

  const motionOff = theme?.settings?.motion === "off";
  const tplTransition = String(theme?.settings?.templateTransition || "fade").toLowerCase();
  const speed = String(theme?.settings?.animationSpeed || "normal").toLowerCase();
  const dur = speed === "fast" ? 160 : speed === "slow" ? 320 : 220;
  const colorScheme = String(theme?.settings?.colorScheme || "");
  const transitionKey = `${resolvedId}:${colorScheme}`;

  if (!menu || !TemplateComponent) return null;

  const showLanguageToggle =
    !hideChrome &&
    !previewMode &&
    !runtime.checkoutOpen &&
    !runtime.customizeOpen &&
    menuLanguages.showSwitcher !== false &&
    menuLanguages.enabled.length > 1;

  const APP_TEMPLATES_WITH_NAV = new Set(["fresh-bistro", "product-orbit", "moody-food", "cozy-coffee", "hudoo", "pizza-italian", "vivid-bite"]);
  const tone = entry?.meta?.tone || "light";
  const isAlwaysVisible = resolvedId === "fast-food";
  const hideFloatingCart = APP_TEMPLATES_WITH_NAV.has(resolvedId);

  const templateProps = { menu: displayMenu, categories, settings: theme.settings, runtime, builder };

  return (
    <div
      className={`relative ${isMallMode && themeColor ? "mall-theme" : ""}`}
      style={{
        ...theme.cssVars,
        fontFamily: theme.fontFamily,
        "--safrah-tpl-dur": `${dur}ms`,
      }}
    >
      {isMallMode && themeColor ? <MallThemeStyles color={themeColor} /> : null}
      {!hideChrome && !previewMode ? (
        <ClosedRestaurantBanner menu={displayMenu} orderingEnabled={runtime.orderingEnabled} />
      ) : null}
      {!showLanguageToggle ? null : (
        <div className="pointer-events-none fixed end-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[205] sm:end-4">
          <PublicMenuLanguageToggle
            menuId={displayMenu?.id}
            languages={menuLanguages}
            tone={tone}
            className="pointer-events-auto"
          />
        </div>
      )}
      <PageLoaderHost
        settings={theme.settings}
        templateId={resolvedId}
        hideChrome={hideChrome}
        contained={Boolean(builder || previewMode)}
      />
      {/* Bottom nav portals here so position:fixed is not trapped by .safrah-template-enter (transform) */}
      {!hideChrome && resolvedId !== "mall-browse" ? (
        <div
          id="safrah-bottom-nav-mount"
          className="pointer-events-none fixed inset-0 z-[29] [&>*]:pointer-events-auto"
          aria-hidden
        />
      ) : null}
      
      {resolvedId === "mall-browse" ? (
        <>
          {runtime.mallView === "browse" && (
            <div className="safrah-anim" data-motion={motionOff ? "off" : "on"}>
              <div
                key={transitionKey}
                className={!motionOff && tplTransition === "fade" ? "safrah-template-enter" : ""}
              >
                <ExperienceRenderer
                  experienceType={entry?.experienceType || "builder"}
                  TemplateComponent={TemplateComponent}
                  templateProps={templateProps}
                />
              </div>
            </div>
          )}
          {runtime.mallView === "item" && <ItemCustomizePage item={runtime.customizingItem} runtime={runtime} />}
          {runtime.mallView === "cart" && <CartPage runtime={runtime} />}
          {runtime.mallView === "tracking" && <TrackingPage runtime={runtime} />}
          {runtime.mallView === "ratings" && <RatingsPage runtime={runtime} />}
          {runtime.mallView === "about" && <AboutPage runtime={runtime} />}
          {!hideChrome && runtime.mallView !== "item" && !runtime.checkoutOpen && (
            <BottomNavigationBar runtime={runtime} mallSlug={mallSlug} />
          )}
        </>
      ) : (
        <div className="safrah-anim min-h-dvh" data-motion={motionOff ? "off" : "on"}>
          <div
            key={transitionKey}
            className={!motionOff && tplTransition === "fade" ? "safrah-template-enter min-h-dvh" : "min-h-dvh"}
          >
            <ExperienceRenderer
              experienceType={entry?.experienceType || "builder"}
              TemplateComponent={TemplateComponent}
              templateProps={templateProps}
            />
          </div>
        </div>
      )}

      {!hideChrome ? <CheckoutModal runtime={runtime} /> : null}
      {!hideChrome && resolvedId !== "marketplace-modern" && resolvedId !== "fresh-bistro" && resolvedId !== "product-orbit" && resolvedId !== "moody-food" && resolvedId !== "cozy-coffee" && resolvedId !== "hudoo" && resolvedId !== "pizza-italian" && resolvedId !== "mall-browse" ? <TemplateRatingCard menuId={menu?.id} variant={resolvedId} /> : null}
      {!hideChrome && resolvedId !== "mall-browse" ? (
        <ItemDetailModal
          open={runtime.customizeOpen}
          item={runtime.customizingItem}
          runtime={runtime}
          onClose={runtime.closeCustomize}
        />
      ) : null}
      {!hideChrome && !builder?.enabled && !hideFloatingCart && resolvedId !== "mall-browse" ? (
        <FloatingCartButton
          runtime={runtime}
          alwaysVisible={isAlwaysVisible}
          variant={tone === "neon" ? "space" : "default"}
        />
      ) : null}
    </div>
  );
}

const MenuRenderer = memo(MenuRendererInner, (prev, next) => {
  if (prev.data !== next.data) return false;
  if (prev.builder !== next.builder) return false;
  if (prev.hideChrome !== next.hideChrome) return false;
  if (prev.previewMode !== next.previewMode) return false;
  if (prev.previewTemplate !== next.previewTemplate) return false;
  if (prev.previewMallSlug !== next.previewMallSlug) return false;
  if (prev.draftSettingsOnly !== next.draftSettingsOnly) return false;
  return prev.previewSettings === next.previewSettings;
});

export default MenuRenderer;
