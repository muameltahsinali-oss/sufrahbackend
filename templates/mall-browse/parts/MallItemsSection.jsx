"use client";

import { useMemo } from "react";
import { useI18n } from "../../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";
import ItemCard from "../../_shared/parts/ItemCard";

function mapItemForCard(item, categoryName) {
  const image = resolveAssetUrl(item?.image);
  return {
    ...item,
    image: image || item?.image || "",
    categoryName,
  };
}

export default function MallItemsSection({
  categories,
  settings,
  runtime,
  activeCategoryId = "__all__",
  searchQuery = "",
  sectionRefs,
  scrollSpyEnabled = false,
}) {
  const { t } = useI18n();
  const normalizedQuery = String(searchQuery || "").trim().toLowerCase();

  const sections = useMemo(() => {
    const list = Array.isArray(categories) ? categories : [];
    const filtered =
      scrollSpyEnabled || activeCategoryId === "__all__"
        ? list
        : list.filter((c) => String(c.id) === String(activeCategoryId));

    return filtered
      .map((category) => {
        const categoryName = String(category?.name || "");
        let items = (category?.items || []).map((item) => mapItemForCard(item, categoryName));
        if (normalizedQuery) {
          items = items.filter((item) => {
            const haystack = [item.name, item.description, categoryName]
              .map((p) => String(p || "").toLowerCase())
              .join(" ");
            return haystack.includes(normalizedQuery);
          });
        }
        return { id: category.id, name: categoryName, items };
      })
      .filter((section) => section.items.length > 0);
  }, [categories, activeCategoryId, normalizedQuery, scrollSpyEnabled]);

  const totalItems = sections.reduce((sum, s) => sum + s.items.length, 0);

  if (totalItems === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-14 text-center">
        <p className="text-sm font-semibold text-slate-500">{t("menu.mall.noMealsMatch")}</p>
      </div>
    );
  }

  const showSectionTitles = (scrollSpyEnabled || activeCategoryId === "__all__") && sections.length > 1;

  return (
    <div className="space-y-3 pb-4">
      {sections.map((section) => (
        <section
          key={section.id}
          id={`category-${section.id}`}
          ref={(el) => {
            if (sectionRefs?.current && el) {
              sectionRefs.current.set(String(section.id), el);
            }
          }}
          className="scroll-mt-36"
        >
          {showSectionTitles ? (
            <h2 className="mb-2 mt-1 text-sm font-extrabold tracking-tight text-slate-900">
              {section.name}
            </h2>
          ) : null}
          <div className="space-y-2">
            {section.items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                settings={settings}
                runtime={runtime}
                variant="mall-delivery"
                tone="light"
                showImages={settings?.showImages !== false}
                categoryName={showSectionTitles ? undefined : section.name}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
