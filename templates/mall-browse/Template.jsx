"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useI18n } from "../../lib/i18n/useI18n";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
import SearchSheet from "../_shared/parts/SearchSheet";
import SmartBanner from "../_shared/parts/SmartBanner";
import MallMenuHeader from "./parts/MallMenuHeader";
import MallCategoryNav from "./parts/MallCategoryNav";
import MallItemsSection from "./parts/MallItemsSection";

export default function MallBrowseTemplate({ menu, categories, settings, runtime, builder }) {
  const { t, dir, locale } = useI18n();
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

  const themeColor =
    menu?.mall?.settings?.theme_color ||
    menu?.mall?.settings?.themeColor ||
    "var(--safrah-primary)";

  const handleSearchSelect = (item) => {
    runtime?.openItemDetail?.(String(item?.id));
    setSearchOpen(false);
  };

  return (
    <div dir={dir} className="min-h-screen bg-zinc-50 pb-32 font-sans text-zinc-900">
      <MallMenuHeader
        menu={menu}
        settings={settings}
        mallSlug={mallSlug}
        onSearchClick={() => setSearchOpen(true)}
      />

      <div className="mx-auto max-w-lg px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))]">
        <div className="mt-4">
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

        {showTabs ? (
          <MallCategoryNav
            categories={tabsCategories}
            activeId={activeCategoryId}
            onSelect={setActiveCategoryId}
          />
        ) : null}

        <MallItemsSection
          categories={categories}
          settings={settings}
          runtime={runtime}
          activeCategoryId={activeCategoryId}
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

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
