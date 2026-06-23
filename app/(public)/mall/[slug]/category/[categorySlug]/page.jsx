import MallCategoryExperience from "../../../../../../components/mall/MallCategoryExperience";
import MallPublicErrorState from "../../../../../../components/mall/MallPublicErrorState";
import { menuApi } from "../../../../../../features/menu/menu.api";

export const dynamic = "force-dynamic";

export default async function MallCategoryPage({ params }) {
  const { slug, categorySlug } = await params;

  try {
    const json = await menuApi.getPublicMall(slug);
    const mall = json?.data;

    if (!mall) {
      return <MallPublicErrorState variant="notFound" />;
    }

    const categories = Array.isArray(mall.categories) ? mall.categories : [];
    const menus = Array.isArray(mall.menus) ? mall.menus : [];
    const matchedCategory = categories.find(
      (cat) =>
        String(cat?.slug || "").toLowerCase() === String(categorySlug || "").toLowerCase() ||
        String(cat?.id || "") === String(categorySlug || ""),
    );
    const filteredMenus = matchedCategory
      ? menus.filter((menu) =>
          (Array.isArray(menu.categories) ? menu.categories : []).some(
            (c) =>
              String(c?.id || "") === String(matchedCategory.id || "") ||
              String(c?.slug || "").toLowerCase() === String(matchedCategory.slug || "").toLowerCase() ||
              String(c?.name || "").toLowerCase() === String(matchedCategory.name || "").toLowerCase(),
          ),
        )
      : menus;

    return (
      <MallCategoryExperience
        mall={mall}
        category={matchedCategory || { name: categorySlug.replace(/-/g, " "), slug: categorySlug }}
        restaurants={filteredMenus}
      />
    );
  } catch (error) {
    console.error("Mall category load error:", error);
    const isNotFound = error?.status === 404;

    return (
      <MallPublicErrorState
        variant={isNotFound ? "notFound" : "categoryLoadError"}
        message={isNotFound ? undefined : error?.message}
      />
    );
  }
}
