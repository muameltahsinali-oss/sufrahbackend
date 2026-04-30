"use client";

import Link from "next/link";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { MarketingTopBar } from "../../components/landing/MarketingTopBar";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../../components/ui/cn";
import { landingCtaPrimary, landingCtaPrimaryOnDark } from "../../components/landing/ctaStyles";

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
    en: { name: "Pro", note: "For growing and multi-branch operations", cta: "Upgrade to Pro" },
    ar: { name: "Pro", note: "للمطاعم المتوسعة ومتعددة الفروع", cta: "الترقية إلى Pro" },
    features: {
      en: ["Unlimited menus", "All templates unlocked", "Advanced visual editor", "Realtime insights + priority support"],
      ar: ["قوائم غير محدودة", "كل القوالب متاحة", "محرر مرئي متقدم", "تحليلات لحظية + دعم أولوية"],
    },
    highlight: true,
  },
];

export default function PricingPage() {
  const { dir, isAr } = useI18n();
  const year = new Date().getFullYear();

  return (
    <div className="min-h-dvh bg-paper text-ink antialiased" dir={dir}>
      <MarketingTopBar />

      <main>
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              {isAr ? "الأسعار" : "Pricing"}
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              {isAr
                ? "خطة واضحة تناسب حجم مطعمك."
                : "Simple pricing that scales with your restaurant."}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-ash">
              {isAr
                ? "ابدأ مجاناً وادفع فقط عندما تحتاج قوالب أكثر، قوائم أكثر، وتشغيل أعمق."
                : "Start free and only pay when you need more templates, more menus, and deeper operations."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-2">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className={`rounded-xl border p-6 transition hover:-translate-y-0.5 hover:shadow-card ${
                  plan.highlight ? "border-ink bg-ink text-white" : "border-black/10 bg-white"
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
                      <span aria-hidden className={plan.highlight ? "text-white" : "text-brand"}>
                        ✓
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.id === "free" ? "/auth/register" : "/dashboard/billing"}
                  className={cn(
                    "mt-7 w-full min-h-11",
                    plan.highlight ? landingCtaPrimaryOnDark : landingCtaPrimary,
                  )}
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
