"use client";

import Link from "next/link";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { LandingNav } from "../../components/landing/LandingNav";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../../components/ui/cn";
import { landingCtaPrimary, landingCtaPrimaryLg, landingCtaPrimaryOnDark, landingCtaPrimarySm, landingCtaSecondary, landingCtaSecondaryMuted } from "../../components/landing/ctaStyles";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { getPlanCatalog } from "../../lib/saas/planCatalog";

export default function PricingPage() {
  const { dir, isAr, locale } = useI18n();
  const year = new Date().getFullYear();
  const plans = getPlanCatalog();
  const currencyLocale = locale === "ar" ? "ar" : "en";

  return (
    <div className="min-h-dvh bg-paper text-ink antialiased" dir={dir}>
      <LandingNav />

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
                  {isAr ? plan.name.ar : plan.name.en}
                </p>
                <p className="mt-2 text-4xl font-semibold tracking-tight">
                  {formatMenuCurrency(plan.priceIqd, "IQD", currencyLocale)}
                  <span className={`text-sm font-medium ${plan.highlight ? "text-zinc-300" : "text-zinc-500"}`}>
                    {" "}
                    {isAr ? plan.period.ar : plan.period.en}
                  </span>
                </p>
                <p className={`mt-2 text-sm ${plan.highlight ? "text-zinc-300" : "text-zinc-600"}`}>
                  {isAr ? plan.note.ar : plan.note.en}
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
                  {isAr ? plan.cta.ar : plan.cta.en}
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
