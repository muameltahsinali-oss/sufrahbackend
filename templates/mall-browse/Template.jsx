"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useI18n } from "../../lib/i18n/useI18n";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import { resolveSmartBanner } from "../../lib/menu/smartBanner";
import SearchSheet from "../_shared/parts/SearchSheet";
import SmartBanner from "../_shared/parts/SmartBanner";
import MallPageShell from "../../components/mall/shell/MallPageShell";
import MallMenuHeader from "./parts/MallMenuHeader";
import MallCategoryNav from "./parts/MallCategoryNav";
import MallItemsSection from "./parts/MallItemsSection";

export default function MallBrowseTemplate({ menu, categories, settings, runtime, builder }) {
  const { t, locale } = useI18n();
  const searchParams = useSearchParams();
  const mallSlug = searchParams?.get("mall") || menu?.mall?.slug || "";

  const [searchOpen, setSearchOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState("__all__");

  const flatItems = useFlatItems(categories);
  const { tabsCategories, showTabs } = useTabsCategories(
    categories,
    "tabswithall",
    t("menu.search.all"),
  );

  const categoryIds = useMemo(() => {
    const list = Array.isArray(categories) ? categories : [];
    return list
      .filter((c) => Array.isArray(c?.items) && c.items.length > 0)
      .map((c) => String(c.id));
  }, [categories]);

  const scrollSpyEnabled = activeCategoryId === "__all__" && categoryIds.length > 1;
  const { sectionRefs, activeId: spyActiveId, scrollTo } = useScrollSpy(
    scrollSpyEnabled ? categoryIds : [],
    { offset: 160 },
  );

  const navActiveId = scrollSpyEnabled ? spyActiveId || categoryIds[0] || "__all__" : activeCategoryId;

  const themeColor =
    menu?.mall?.settings?.theme_color ||
    menu?.mall?.settings?.themeColor ||
    "var(--safrah-primary)";

  const bannerResolved = useMemo(
    () => resolveSmartBanner({ settings, flatItems, locale }),
    [settings, flatItems, locale],
  );

  const handleSearchSelect = (item) => {
    runtime?.openItemDetail?.(String(item?.id));
    setSearchOpen(false);
  };

  const handleCategorySelect = (id) => {
    if (id === "__all__") {
      setActiveCategoryId("__all__");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (scrollSpyEnabled) {
      scrollTo(id);
      return;
    }
    setActiveCategoryId(id);
  };

  return (
    <MallPageShell mall={menu?.mall} className="!pb-0" withTheme={false}>
      <MallMenuHeader
        menu={menu}
        settings={settings}
        mallSlug={mallSlug}
        onSearchClick={() => setSearchOpen(true)}
        compact
      />

      <div className="mx-auto max-w-lg px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))]">
        {bannerResolved.visible ? (
          <div className="mt-3">
            <SmartBanner
              variant="bistro"
              settings={settings}
              flatItems={flatItems}
              locale={locale}
              primaryColor={themeColor}
              onNavigate={(target) => {
                if (String(target).startsWith("product:")) {
                  runtime?.openItemDetail?.(String(target).replace(/^product:/, ""));
                }
              }}
              builder={builder}
              builderEnabled={Boolean(builder?.enabled)}
              tone="light"
            />
          </div>
        ) : null}

        {showTabs ? (
          <MallCategoryNav
            categories={tabsCategories}
            activeId={navActiveId}
            onSelect={handleCategorySelect}
          />
        ) : null}

        <MallItemsSection
          categories={categories}
          settings={settings}
          runtime={runtime}
          activeCategoryId={activeCategoryId}
          sectionRefs={sectionRefs}
          scrollSpyEnabled={scrollSpyEnabled}
        />
      </div>

      <SearchSheet
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        flatItems={flatItems}
        settings={settings}
        runtime={runtime}
        onSelect={handleSearchSelect}
      />
    </MallPageShell>
  );
}
