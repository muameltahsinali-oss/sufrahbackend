"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../../components/ui/cn";
import { useOrderTracker } from "../../../components/menu/useOrderTracker";
import { isTerminalGuestStatus } from "../../../lib/orders/guestStatus";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useFlatItems } from "../hooks/useFlatItems";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { useTabsCategories } from "../hooks/useTabsCategories";
import { layoutFromSettings } from "../layoutFromSettings";
import PublishedHeroRouter from "../heroes/PublishedHeroRouter";
import CategoryTabs from "../parts/CategoryTabs";
import CategoryItemsByLayout from "../parts/CategoryItemsByLayout";
import Footer from "../parts/Footer";
import SectionsPipe from "../parts/SectionsPipe";
import TemplateBottomNav from "../parts/TemplateBottomNav";
import AboutRestaurantSheet from "../parts/AboutRestaurantSheet";
import ReviewsSheet from "../parts/ReviewsSheet";
import SearchSheet from "../parts/SearchSheet";
import OrderStatusSheet from "../parts/OrderStatusSheet";
import { renderUniversalSection } from "../parts/renderUniversalSection";

function defaultBottomItems(t) {
  return [
    { id: "menu", label: t("menu.nav.menu"), target: "categories", icon: "menu", enabled: true },
    { id: "about", label: t("menu.nav.profile"), target: "about", icon: "info", enabled: true },
    { id: "reviews", label: t("menu.nav.reviews"), target: "reviews", icon: "star", enabled: true },
    { id: "cart", label: t("menu.nav.cart"), target: "cart", icon: "cart", enabled: true },
  ];
}

function dishEditorialBottomItems(t) {
  return [
    { id: "home", label: t("menu.nav.home"), target: "hero", icon: "home", enabled: true },
    { id: "search", label: t("menu.nav.search"), target: "search", icon: "search", enabled: true },
    { id: "cart", label: t("menu.nav.cart"), target: "cart", icon: "cart", enabled: true },
    { id: "restaurant", label: t("menu.nav.restaurant"), target: "about", icon: "store", enabled: true },
  ];
}

export default function StandardMenuShell({
  templateId,
  tone = "light",
  menu,
  categories,
  settings,
  runtime,
  builder,
  renderExtraSection,
}) {
  const { t } = useI18n();
  const templateKey = String(templateId || "").toLowerCase();
  const isDishEditorial = templateKey === "dish-editorial";
  const builderEnabled = Boolean(builder?.enabled);
  const showImages = Boolean(settings?.showImages);
  const categoryMode = String(settings?.categoryMode || "tabswithall").toLowerCase();
  const bottomNavCfg =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const flat = useFlatItems(categories);
  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const { tabsCategories, showTabs } = useTabsCategories(categories, categoryMode, t("menu.search.all"));
  const categoryItemVariant = isDishEditorial ? "editorial" : undefined;
  const categoryTitleClass = isDishEditorial
    ? cn("text-base font-semibold tracking-tight", tone === "dark" ? "font-serif text-white" : "font-serif text-zinc-900")
    : cn("text-base font-semibold", tone === "dark" ? "text-white" : "text-zinc-900");

  const [activeBottom, setActiveBottom] = useState(isDishEditorial ? "home" : "menu");
  const [aboutOpen, setAboutOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const homeRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const bottomNavItems = useMemo(
    () => (isDishEditorial ? dishEditorialBottomItems(t) : defaultBottomItems(t)),
    [isDishEditorial, t],
  );

  function smoothTo(ref, fallback = homeRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    if (runtime?.orderTrackingOpen) {
      setOrderSheetOpen(true);
      runtime?.clearOrderTrackingOpen?.();
    }
  }, [runtime?.orderTrackingOpen, runtime]);

  const orderTracker = useOrderTracker({
    menuId: menu?.id,
    orderId: runtime?.lastOrderId,
    initialStatus: runtime?.lastOrderStatus,
    setOrderStatus: runtime?.setLastOrderStatus,
    sheetOpen: Boolean(runtime?.lastOrderId),
  });

  const showOrderTrackButton =
    Boolean(runtime?.lastOrderId) &&
    orderTracker.status &&
    !isTerminalGuestStatus(orderTracker.status);

  function handleBottomNav({ key, target }) {
    const navTarget = String(target || key || "").toLowerCase();
    if (navTarget === "home" || navTarget === "hero") smoothTo(homeRef);
    else if (navTarget === "menu" || navTarget === "categories") smoothTo(categoriesRef, homeRef);
    else if (navTarget === "search") setSearchOpen(true);
    else if (navTarget === "about") setAboutOpen(true);
    else if (navTarget === "reviews") setReviewsOpen(true);
    else if (navTarget === "notifications" || navTarget === "orders" || navTarget === "tracking" || navTarget === "order") {
      setOrderSheetOpen(true);
    }
    else if (navTarget === "cart") {
      if (runtime?.orderingEnabled && runtime?.setCheckoutOpen) runtime.setCheckoutOpen(true);
      else smoothTo(categoriesRef, homeRef);
    } else smoothTo(homeRef);
    setActiveBottom(String(key || target || "menu"));
  }

  function renderCategoriesSection() {
    return (
      <div ref={categoriesRef} className="space-y-4">
        {showTabs ? (
          <CategoryTabs
            categories={tabsCategories}
            activeId={activeId}
            onSelect={(id) => {
              if (String(id) === "__all__") {
                smoothTo(categoriesRef, homeRef);
                return;
              }
              scrollTo(id);
            }}
            tone={tone}
            variant={isDishEditorial ? "editorialPills" : "default"}
            className="sticky top-2 z-20"
          />
        ) : null}
        <div className="space-y-6">
          {(categories || []).map((cat) => (
            <section
              key={String(cat.id)}
              ref={(el) => {
                if (el && sectionRefs?.current) sectionRefs.current.set(String(cat.id), el);
              }}
              className="space-y-3"
            >
              <h3 className={categoryTitleClass}>
                {cat.name}
              </h3>
              <CategoryItemsByLayout
                items={cat.items || []}
                categoryName={cat.name}
                settings={settings}
                runtime={runtime}
                showImages={showImages}
                tone={tone}
                itemVariant={categoryItemVariant}
                effectiveLayout={layoutSig.effectiveLayout}
                cols={layoutSig.cols}
                isHorizontalRails={layoutSig.isHorizontalRails}
                isAppFeed={layoutSig.isAppFeed}
              />
            </section>
          ))}
        </div>
      </div>
    );
  }

  function renderSection(section) {
    const s = section || {};
    if (s.type === "hero") {
      return (
        <div ref={homeRef}>
          <PublishedHeroRouter
            menu={menu}
            settings={settings}
            builder={builder}
            builderEnabled={builderEnabled}
            tone={tone}
            templateId={templateId}
            onOpenReviews={() => setReviewsOpen(true)}
            onOpenMenu={() => smoothTo(categoriesRef, homeRef)}
          />
        </div>
      );
    }
    if (s.type === "categories") return renderCategoriesSection();
    if (s.type === "footer") {
      return (
        <div ref={footerRef}>
          <Footer tone={tone} />
        </div>
      );
    }
    if (typeof renderExtraSection === "function") {
      const custom = renderExtraSection(s);
      if (custom) return custom;
    }
    return renderUniversalSection(s, {
      tone,
      settings,
      runtime,
      builder,
      builderEnabled,
      categories,
      activeCategoryId: activeId,
      onSelectCategory: scrollTo,
      flatItems: flat,
      bottomNavActiveKey: activeBottom,
      onBottomNavNavigate: handleBottomNav,
      bottomNavDisabled: true,
    });
  }

  const fallbackSections = (
    <>
      <div ref={homeRef}>
        <PublishedHeroRouter
          menu={menu}
          settings={settings}
          builder={builder}
          builderEnabled={builderEnabled}
          tone={tone}
          templateId={templateId}
          onOpenReviews={() => setReviewsOpen(true)}
          onOpenMenu={() => smoothTo(categoriesRef, homeRef)}
        />
      </div>
      {renderCategoriesSection()}
      <div ref={footerRef}>
        <Footer tone={tone} />
      </div>
    </>
  );

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-md px-3 pb-32 pt-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5",
        tone === "dark" ? "bg-zinc-950 text-white" : "bg-white text-zinc-900",
      )}
    >
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={fallbackSections}
      />

      {bottomNavCfg.enabled !== false ? (
        <TemplateBottomNav
          props={{
            style: bottomNavCfg.style || "floating",
            items:
              Array.isArray(bottomNavCfg.items) && bottomNavCfg.items.length > 0
                ? bottomNavCfg.items
                : bottomNavItems,
          }}
          activeKey={activeBottom}
          onNavigate={handleBottomNav}
          cartCount={Number(runtime?.cartCount || 0)}
          tone={tone}
          contained={builderEnabled}
        />
      ) : null}

      <AboutRestaurantSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        menu={menu}
        settings={settings}
        templateId={templateId}
      />
      <ReviewsSheet
        open={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
        menu={menu}
        settings={settings}
        templateId={templateId}
      />
      <SearchSheet
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        flatItems={flat}
        settings={settings}
        runtime={runtime}
        onSelect={(item) => {
          if (item?.id && runtime?.openItemDetail) runtime.openItemDetail(String(item.id));
        }}
      />

      {showOrderTrackButton ? (
        <button
          type="button"
          onClick={() => setOrderSheetOpen(true)}
          className={cn(
            "fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-bold shadow-lg transition hover:scale-[1.02]",
            tone === "dark" ? "bg-white text-zinc-950" : "bg-zinc-900 text-white",
          )}
        >
          {t("menu.nav.trackOrder")}
        </button>
      ) : null}

      <OrderStatusSheet
        open={orderSheetOpen}
        onClose={() => setOrderSheetOpen(false)}
        menu={menu}
        runtime={runtime}
        tracker={orderTracker}
      />
    </div>
  );
}
