import MallRenderer from "../../../../../../components/mall/MallRenderer";
import Link from "next/link";
import { menuApi } from "../../../../../../features/menu/menu.api";

export const dynamic = "force-dynamic";

export default async function MallCategoryPage({ params }) {
  const { slug, categorySlug } = await params;
  
  try {
    const json = await menuApi.getPublicMall(slug);
    const mall = json?.data;
    
    if (!mall) {
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center font-sans" dir="rtl">
          <div className="max-w-md w-full bg-white rounded-2xl border border-black/8 p-8 shadow-sm">
            <div className="text-4xl mb-4">🏪</div>
            <h1 className="text-xl font-bold text-ink mb-2">المول غير موجود</h1>
            <p className="text-sm text-graphite mb-6">عذراً، لم نتمكن من العثور على هذا المول في نظامنا.</p>
            <Link href="/" className="inline-block rounded-xl bg-brand py-2.5 px-6 text-sm font-semibold text-white transition-all hover:bg-brand/90">
              العودة للرئيسية
            </Link>
          </div>
        </div>
      );
    }

    const categories = Array.isArray(mall.categories) ? mall.categories : [];
    const menus = Array.isArray(mall.menus) ? mall.menus : [];
    const matchedCategory = categories.find(
      (cat) =>
        String(cat?.slug || "").toLowerCase() === String(categorySlug || "").toLowerCase() ||
        String(cat?.id || "") === String(categorySlug || "")
    );
    const filteredMenus = matchedCategory
      ? menus.filter((menu) =>
          (Array.isArray(menu.categories) ? menu.categories : []).some(
            (c) =>
              String(c?.id || "") === String(matchedCategory.id || "") ||
              String(c?.slug || "").toLowerCase() === String(matchedCategory.slug || "").toLowerCase() ||
              String(c?.name || "").toLowerCase() === String(matchedCategory.name || "").toLowerCase()
          )
        )
      : menus;

    return (
        <div className="min-h-screen bg-gray-50 pb-20 font-sans" dir="rtl">
            {/* Header / Hero */}
            <div className="relative pb-6 bg-white shadow-sm rounded-b-3xl">
                <div 
                    className="h-40 w-full bg-cover bg-center relative rounded-b-3xl"
                    style={{ backgroundImage: mall.cover_image ? `url(${mall.cover_image})` : undefined }}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent rounded-b-3xl"></div>
                    <div className="absolute top-4 left-4">
                        <Link href={`/mall/${mall.slug}`} className="bg-white/20 hover:bg-white/40 backdrop-blur text-white px-3 py-1.5 rounded-lg text-sm font-medium transition">
                            &larr; Back to {mall.name}
                        </Link>
                    </div>
                    <div className="absolute bottom-6 left-6 right-6">
                        <h1 className="text-3xl font-bold text-white drop-shadow-md">{matchedCategory?.name || categorySlug.replace(/-/g, " ")}</h1>
                        <p className="text-gray-200 text-sm mt-1">اكتشف أفضل المطاعم في هذا القسم</p>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 mt-8 space-y-12">
                <section>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredMenus.length === 0 ? (
                            <div className="col-span-full rounded-2xl border border-gray-100 bg-white p-10 text-center text-gray-500">
                                لا توجد مطاعم في هذا القسم حالياً.
                            </div>
                        ) : null}
                        {filteredMenus.map(menu => (
                            <Link 
                                href={`/${menu.slug}?mall=${mall.slug}`} 
                                key={menu.id} 
                                className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition block"
                            >
                                <div className="h-40 w-full bg-gray-200 relative overflow-hidden">
                                    {menu.cover_image && (
                                        <img src={menu.cover_image} alt={menu.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                    )}
                                </div>
                                <div className="p-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900">{menu.name}</h3>
                                        <p className="text-sm text-gray-500 mt-1">اضغط لعرض القائمة</p>
                                    </div>
                                    <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-black group-hover:text-white transition">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
  } catch (error) {
    console.error("Mall category load error:", error);
    
    const isNotFound = error?.status === 404;
    
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center font-sans" dir="rtl">
        <div className="max-w-md w-full bg-white rounded-2xl border border-black/8 p-8 shadow-sm">
          <div className="text-4xl mb-4">{isNotFound ? "🏪" : "⚠️"}</div>
          <h1 className="text-xl font-bold text-ink mb-2">
            {isNotFound ? "المول غير موجود" : "خطأ في تحميل تجربة التصنيف"}
          </h1>
          <p className="text-sm text-graphite mb-6">
            {isNotFound 
              ? "عذراً، لم نتمكن من العثور على هذا المول في نظامنا." 
              : `حدث خطأ أثناء تحميل بيانات المول: ${error?.message || "يرجى المحاولة لاحقاً."}`}
          </p>
          <Link href="/" className="inline-block rounded-xl bg-brand py-2.5 px-6 text-sm font-semibold text-white transition-all hover:bg-brand/90">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }
}
