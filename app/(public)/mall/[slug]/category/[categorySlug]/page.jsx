import MallCategoryExperience from "../../../../../../components/mall/MallCategoryExperience";
import Link from "next/link";
import { menuApi } from "../../../../../../features/menu/menu.api";

export const dynamic = "force-dynamic";

function MallErrorState({ isNotFound, message }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center font-sans" dir="rtl">
      <div className="w-full max-w-md rounded-2xl border border-black/8 bg-white p-8 shadow-sm">
        <div className="mb-4 text-4xl">{isNotFound ? "🏪" : "⚠️"}</div>
        <h1 className="mb-2 text-xl font-bold text-ink">
          {isNotFound ? "المول غير موجود" : "خطأ في تحميل تجربة التصنيف"}
        </h1>
        <p className="mb-6 text-sm text-graphite">
          {isNotFound
            ? "عذراً، لم نتمكن من العثور على هذا المول في نظامنا."
            : message || "يرجى المحاولة لاحقاً."}
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-95"
        >
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}

export default async function MallCategoryPage({ params }) {
  const { slug, categorySlug } = await params;

  try {
    const json = await menuApi.getPublicMall(slug);
    const mall = json?.data;

    if (!mall) {
      return <MallErrorState isNotFound />;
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
    return (
      <MallErrorState
        isNotFound={error?.status === 404}
        message={error?.message}
      />
    );
  }
}
