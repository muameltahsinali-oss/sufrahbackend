import MallRenderer from "../../../../components/mall/MallRenderer";
import { menuApi } from "../../../../features/menu/menu.api";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function MallPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const entrySource = resolvedSearchParams?.source || null;
  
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

    return <MallRenderer mall={mall} entrySource={entrySource} />;
  } catch (error) {
    console.error("Mall page load error:", error);
    
    const isNotFound = error?.status === 404;
    
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center font-sans" dir="rtl">
        <div className="max-w-md w-full bg-white rounded-2xl border border-black/8 p-8 shadow-sm">
          <div className="text-4xl mb-4">{isNotFound ? "🏪" : "⚠️"}</div>
          <h1 className="text-xl font-bold text-ink mb-2">
            {isNotFound ? "المول غير موجود" : "خطأ في تحميل تجربة المول"}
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
