"use client";

import Link from "next/link";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { MarketingTopBar } from "../../components/landing/MarketingTopBar";
import { useI18n } from "../../lib/i18n/useI18n";

const plans = [
  {
    id: "free",
    price: "$0",
    en: { name: "Starter", note: "Perfect for one menu", cta: "Start free" },
    ar: { name: "بداية", note: "مناسب لقائمة واحدة", cta: "ابدأ مجاناً" },
    features: {
      en: ["1 active menu", "Minimal + Modern + Luxury templates", "QR + public menu link", "Up to 40 items"],
      ar: ["قائمة واحدة فعالة", "قوالب Minimal + Modern + Luxury", "QR + رابط قائمة عام", "حتى 40 صنف"],
    },
  },
  {
    id: "pro",
    price: "$19",
    en: { name: "Pro", note: "For growing restaurant groups", cta: "Upgrade to Pro" },
    ar: { name: "Pro", note: "للمطاعم المتوسعة", cta: "الترقية إلى Pro" },
    features: {
      en: ["Up to 25 menus", "All templates unlocked", "Higher item limits", "Team operations ready"],
      ar: ["حتى 25 قائمة", "كل القوالب متاحة", "حدود أصناف أعلى", "جاهز لتشغيل الفريق"],
    },
    highlight: true,
  },
  {
    id: "premium",
    price: "$49",
    en: { name: "Premium", note: "For advanced operations", cta: "Go Premium" },
    ar: { name: "Premium", note: "للتشغيل المتقدم", cta: "اشترك Premium" },
    features: {
      en: ["Everything in Pro", "Advanced visual editor", "Realtime insights and analytics", "Priority support path"],
      ar: ["كل ما في Pro", "محرر مرئي متقدم", "تحليلات ورؤى لحظية", "مسار دعم أولوية"],
    },
  },
];

export default function PricingPage() {
  const { dir, isAr } = useI18n();
  const year = new Date().getFullYear();

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900 antialiased" dir={dir}>
      <MarketingTopBar />

      <main>
        <section className="border-b border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {isAr ? "الأسعار" : "Pricing"}
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
              {isAr
                ? "خطة واضحة تناسب حجم مطعمك."
                : "Simple pricing that scales with your restaurant."}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-zinc-600">
              {isAr
                ? "ابدأ مجاناً وادفع فقط عندما تحتاج قوالب أكثر، قوائم أكثر، وتشغيل أعمق."
                : "Start free and only pay when you need more templates, more menus, and deeper operations."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className={`rounded-[1.5rem] border p-6 transition hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(0,0,0,0.08)] ${
                  plan.highlight ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-white"
                }`}
              >
                <p className={`text-sm font-semibold ${plan.highlight ? "text-zinc-200" : "text-zinc-500"}`}>
                  {isAr ? plan.ar.name : plan.en.name}
                </p>
                <p className="mt-2 text-4xl font-semibold tracking-tight">
                  {plan.price}
                  <span className={`text-sm font-medium ${plan.highlight ? "text-zinc-300" : "text-zinc-500"}`}>
                    {" "}
                    / {isAr ? "شهر" : "month"}
                  </span>
                </p>
                <p className={`mt-2 text-sm ${plan.highlight ? "text-zinc-300" : "text-zinc-600"}`}>
                  {isAr ? plan.ar.note : plan.en.note}
                </p>

                <ul className="mt-6 space-y-2">
                  {(isAr ? plan.features.ar : plan.features.en).map((feature) => (
                    <li key={feature} className={`flex items-start gap-2 text-sm ${plan.highlight ? "text-zinc-100" : "text-zinc-700"}`}>
                      <span aria-hidden className={plan.highlight ? "text-white" : "text-emerald-600"}>
                        ✓
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.id === "free" ? "/auth/register" : "/dashboard/billing"}
                  className={`mt-7 inline-flex min-h-11 w-full items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition ${
                    plan.highlight
                      ? "bg-white text-zinc-900 hover:bg-zinc-100"
                      : "bg-zinc-900 text-white hover:bg-zinc-800"
                  }`}
                >
                  {isAr ? plan.ar.cta : plan.en.cta}
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>

      <LandingFooter year={year} />
    </div>
  );
}
