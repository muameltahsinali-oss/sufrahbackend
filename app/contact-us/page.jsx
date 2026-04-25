"use client";

import Link from "next/link";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { MarketingTopBar } from "../../components/landing/MarketingTopBar";
import { useI18n } from "../../lib/i18n/useI18n";

const channels = [
  {
    id: "sales",
    en: { title: "Sales", body: "Need a plan recommendation for your branch size and order volume?" },
    ar: { title: "المبيعات", body: "تحتاج توصية خطة حسب حجم الفرع وحجم الطلبات؟" },
    value: "sales@sufrah.app",
  },
  {
    id: "support",
    en: { title: "Support", body: "Need help with setup, menu publishing, or dashboard flow?" },
    ar: { title: "الدعم", body: "تحتاج مساعدة بالإعداد أو النشر أو لوحة التحكم؟" },
    value: "support@sufrah.app",
  },
  {
    id: "partnerships",
    en: { title: "Partnerships", body: "Want to partner with Sufrah across venues and franchise groups?" },
    ar: { title: "الشراكات", body: "تريد شراكة مع Sufrah عبر عدة فروع أو مجموعات؟" },
    value: "partners@sufrah.app",
  },
];

export default function ContactUsPage() {
  const { dir, isAr } = useI18n();
  const year = new Date().getFullYear();

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900 antialiased" dir={dir}>
      <MarketingTopBar />

      <main>
        <section className="border-b border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {isAr ? "تواصل معنا" : "Contact us"}
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
              {isAr
                ? "فريقنا جاهز يساعدك تطلق بشكل أسرع."
                : "Our team is ready to help you launch faster."}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-zinc-600">
              {isAr
                ? "سواء تحتاج عرض سريع، استشارة تشغيل، أو دعم فني، نرد عليك خلال يوم عمل."
                : "Whether you need a quick walkthrough, operations consultation, or technical support, we reply within one business day."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-3">
            {channels.map((channel) => (
              <article
                key={channel.id}
                className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(0,0,0,0.08)]"
              >
                <h2 className="text-lg font-semibold text-zinc-900">
                  {isAr ? channel.ar.title : channel.en.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  {isAr ? channel.ar.body : channel.en.body}
                </p>
                <a
                  href={`mailto:${channel.value}`}
                  className="mt-6 inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
                >
                  {channel.value}
                </a>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-[1.5rem] border border-zinc-200 bg-white p-6 sm:p-8">
            <h3 className="text-2xl font-semibold tracking-tight text-zinc-900">
              {isAr ? "جاهز تبدأ؟" : "Ready to start?"}
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
              {isAr
                ? "إذا كنت تريد التجربة مباشرة، ابدأ بإنشاء قائمة مجانية وارجع لنا لأي مساعدة أثناء الإعداد."
                : "If you want to try immediately, create your free menu and reach out any time during setup."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/auth/register"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                {isAr ? "إنشاء قائمة مجانية" : "Create Free Menu"}
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-300 bg-white px-5 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50"
              >
                {isAr ? "عرض الأسعار" : "View Pricing"}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter year={year} />
    </div>
  );
}
