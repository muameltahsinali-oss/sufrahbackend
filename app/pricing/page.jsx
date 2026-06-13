"use client";

import { useState } from "react";
import Link from "next/link";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { LandingNav } from "../../components/landing/LandingNav";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../../components/ui/cn";
import { landingCtaPrimary, landingCtaPrimaryOnDark, landingCtaPrimarySm, landingCtaSecondary } from "../../components/landing/ctaStyles";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { getPlanCatalog, TRIAL_DAYS } from "../../lib/saas/planCatalog";

export default function PricingPage() {
  const { dir, isAr, locale } = useI18n();
  const year = new Date().getFullYear();
  const plans = getPlanCatalog();
  const currencyLocale = locale === "ar" ? "ar" : "en";

  // State to toggle billing cycle: 'monthly' | 'annually'
  const [billingCycle, setBillingCycle] = useState("annually");
  
  // State for FAQ accordion
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: isAr ? "هل أحتاج بطاقة ائتمان للتجربة؟" : "Do I need a credit card for the trial?",
      a: isAr
        ? `لا. عند التسجيل تحصل على ${TRIAL_DAYS} يوم تجربة Starter بدون أي تفاصيل دفع.`
        : `No. Register to get a ${TRIAL_DAYS}-day Starter trial with no payment details.`,
    },
    {
      q: isAr ? "ماذا يحدث بعد التجربة؟" : "What happens after the trial?",
      a: isAr
        ? "بدون اشتراك، تتوقف لوحة التحكم والقائمة العامة حتى تدفع Starter أو Growth."
        : "Without a subscription, your dashboard and public menu go offline until you pay for Starter or Growth.",
    },
    {
      q: isAr ? "كيف أدفع؟" : "How do I pay?",
      a: isAr
        ? "من لوحة التحكم → الفوترة عبر AlQaseh، أو تفعيل يدوي من فريق المبيعات."
        : "From Dashboard → Billing via AlQaseh, or manual activation by our sales team.",
    },
    {
      q: isAr ? "هل يمكن الترقية إلى Growth؟" : "Can I upgrade to Growth?",
      a: isAr ? "نعم، في أي وقت من صفحة الفوترة." : "Yes, anytime from the billing page.",
    },
  ];

  const comparisonFeatures = [
    { name: isAr ? "تجربة مجانية" : "Free trial", starter: `${TRIAL_DAYS} ${isAr ? "يوم" : "days"}`, growth: `${TRIAL_DAYS} ${isAr ? "يوم" : "days"}` },
    { name: isAr ? "قوائم نشطة" : "Active menus", starter: "1", growth: isAr ? "غير محدود" : "Unlimited" },
    { name: isAr ? "الأصناف" : "Menu items", starter: "150", growth: "500" },
    { name: isAr ? "القوالب" : "Templates", starter: "Starter", growth: isAr ? "الكل" : "All" },
    { name: isAr ? "التحليلات (مخططات)" : "Analytics (charts)", starter: isAr ? "مفتوح" : "Unlimited", growth: isAr ? "مفتوح" : "Unlimited" },
    { name: isAr ? "تقارير AI" : "AI reports / mo", starter: "2", growth: "8" },
    { name: "Ayan / mo", starter: "100", growth: "300" },
    { name: isAr ? "استيراد صور / شهر" : "Photo imports / mo", starter: "9", growth: "25" },
    { name: isAr ? "استيراد صوت / شهر" : "Voice imports / mo", starter: "15", growth: "35" },
  ];

  return (
    <div className="min-h-dvh bg-paper text-ink antialiased flex flex-col" dir={dir}>
      <LandingNav />

      <main className="flex-grow">
        {/* Header Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-white to-transparent py-16 text-center">
          {/* Subtle aurora blob */}
          <div className="absolute top-0 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-brand/5 blur-3xl" aria-hidden />

          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-1.5 text-xs font-semibold text-brand shadow-sm">
              {isAr ? "خطط الاشتراك" : "Pricing Plans"}
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {isAr ? "خطط مرنة تناسب حجم مطعمك" : "Flexible plans that scale with you"}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-ash">
              {isAr
                ? `سجّل وابدأ بتجربة Starter ${TRIAL_DAYS} يوماً. بعدها اختر Starter أو Growth سنوياً.`
                : `Register for a ${TRIAL_DAYS}-day Starter trial, then choose Starter or Growth annually.`}
            </p>

            {/* Billing cycle toggle button */}
            <div className="mt-10 flex items-center justify-center gap-4">
              <span className={cn("text-sm font-semibold transition-colors duration-200", billingCycle === "monthly" ? "text-ink" : "text-ash")}>
                {isAr ? "دفع شهري" : "Monthly"}
              </span>
              <button
                type="button"
                onClick={() => setBillingCycle(billingCycle === "monthly" ? "annually" : "monthly")}
                className="relative inline-flex h-6.5 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-zinc-200 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand/20"
                style={{ backgroundColor: billingCycle === "annually" ? "var(--brand-red)" : "" }}
                aria-label="Toggle billing cycle"
              >
                <span
                  className={cn(
                    "pointer-events-none inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out",
                    billingCycle === "annually" ? (isAr ? "-translate-x-5.5" : "translate-x-5.5") : "translate-x-0"
                  )}
                />
              </button>
              <div className="flex items-center gap-2">
                <span className={cn("text-sm font-semibold transition-colors duration-200", billingCycle === "annually" ? "text-ink" : "text-ash")}>
                  {isAr ? "دفع سنوي" : "Annually"}
                </span>
                <span className="inline-flex items-center rounded-full bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand">
                  {isAr ? "وفر 20%" : "Save 20%"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Cards Section */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
            {plans.map((plan) => {
              const isGrowth = plan.id === "growth";
              const calculatedPrice = plan.priceIqd;

              return (
                <article
                  key={plan.id}
                  className={cn(
                    "rounded-3xl p-8 transition duration-300 transform hover:-translate-y-1 flex flex-col justify-between relative",
                    isGrowth
                      ? "bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-white shadow-2xl border-2 border-brand/35 hover:shadow-brand/20"
                      : "bg-white text-ink border border-black/5 shadow-md hover:shadow-xl hover:border-brand/20"
                  )}
                >
                  {isGrowth && (
                    <div className="absolute top-0 right-1/2 translate-x-1/2 h-[3px] w-1/2 bg-gradient-to-r from-transparent via-brand to-transparent" aria-hidden />
                  )}

                  <div>
                    {/* Header of Card */}
                    <div className="flex items-center justify-between">
                      <h3 className={cn("text-xl font-bold", isGrowth ? "text-white" : "text-ink")}>
                        {isAr ? plan.name.ar : plan.name.en}
                      </h3>
                      {isGrowth && (
                        <span className="rounded-full bg-brand px-3 py-1 text-xs font-extrabold text-white uppercase tracking-wider animate-pulse shadow-md shadow-brand/30">
                          {isAr ? "الأكثر شعبية" : "Popular"}
                        </span>
                      )}
                    </div>

                    <p className={cn("mt-4 text-sm leading-6", isGrowth ? "text-zinc-300" : "text-ash")}>
                      {isAr ? plan.summary.ar : plan.summary.en}
                    </p>

                    {/* Price Tag */}
                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="text-4xl font-extrabold tracking-tight">
                        {calculatedPrice === 0 
                          ? (isAr ? "مجاني" : "Free") 
                          : formatMenuCurrency(calculatedPrice, "IQD", currencyLocale)}
                      </span>
                      {calculatedPrice > 0 && (
                        <span className={cn("text-xs font-semibold", isGrowth ? "text-zinc-400" : "text-ash")}>
                          {isAr ? "/سنوياً" : "/year"}
                        </span>
                      )}
                    </div>
                    {billingCycle === "annually" && calculatedPrice > 0 && (
                      <p className="mt-1 text-xs font-semibold text-brand">
                        {isAr 
                          ? `(ما يعادل ${formatMenuCurrency(plan.priceIqd * 0.8, "IQD", currencyLocale)} شهرياً)` 
                          : `(Equivalent to ${formatMenuCurrency(plan.priceIqd * 0.8, "IQD", currencyLocale)}/mo)`}
                      </p>
                    )}

                    {/* Features List */}
                    <ul className="mt-8 space-y-4 border-t border-black/5 pt-6 lg:border-white/5">
                      {(isAr ? plan.features.ar : plan.features.en).map((feature) => (
                        <li key={feature} className="flex items-start gap-3 text-sm">
                          <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold", isGrowth ? "bg-brand/20 text-brand" : "bg-zinc-100 text-zinc-700")}>
                            ✓
                          </span>
                          <span className={isGrowth ? "text-zinc-200" : "text-graphite"}>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action CTA */}
                  <div className="mt-8 pt-4">
                    <Link
                      href="/auth/register"
                      className={cn(
                        "w-full text-center py-3.5 text-sm font-bold rounded-2xl shadow-sm transition-all duration-300 block",
                        isGrowth ? landingCtaPrimaryOnDark : landingCtaPrimary,
                      )}
                    >
                      {isAr ? plan.cta.ar : plan.cta.en}
                    </Link>
                    <p className={cn("mt-3 text-center text-xs", isGrowth ? "text-zinc-500" : "text-ash")}>
                      {isAr ? plan.note.ar : plan.note.en}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Detailed Comparison Table */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 border-t border-black/5">
          <div className="text-center space-y-3 mb-10">
            <h2 className="text-2xl font-bold text-ink">
              {isAr ? "مقارنة تفصيلية للميزات" : "Detailed Feature Comparison"}
            </h2>
            <p className="text-sm text-ash max-w-xl mx-auto">
              {isAr 
                ? "تصفح الفروقات التقنية والحدود التشغيلية لكل خطة لتحديد خيارك الأنسب لعملك." 
                : "Explore technical details and operational limits for each plan to find the best fit."}
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-black/5 bg-white shadow-soft">
            <table className="w-full border-collapse text-start text-sm">
              <thead>
                <tr className="border-b border-black/5 bg-zinc-50/50 font-semibold text-ink">
                  <th className="px-6 py-4 text-start font-bold">{isAr ? "الميزة / الصلاحية" : "Feature / Capacity"}</th>
                  <th className="px-6 py-4 text-start w-1/4 font-bold">{isAr ? "خطة البداية (Starter)" : "Starter Plan"}</th>
                  <th className="px-6 py-4 text-start w-1/4 font-bold text-brand">{isAr ? "Growth" : "Growth"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 text-graphite">
                {comparisonFeatures.map((feat, idx) => (
                  <tr key={idx} className="hover:bg-zinc-50/30 transition duration-150">
                    <td className="px-6 py-4 font-medium text-ink">{feat.name}</td>
                    <td className="px-6 py-4 font-normal">{feat.starter}</td>
                    <td className="px-6 py-4 font-semibold text-zinc-900">{feat.growth}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ Accordion Section */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 border-t border-black/5">
          <div className="text-center space-y-3 mb-10">
            <h2 className="text-2xl font-bold text-ink">
              {isAr ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
            </h2>
            <p className="text-sm text-ash">
              {isAr 
                ? "إجابات سريعة للأسئلة المكررة حول الفوترة والترقية في طاولة." 
                : "Quick answers to common questions about plans and billing in Tawlah."}
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-black/5 bg-white shadow-sm overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between px-6 py-5 text-start font-bold text-ink hover:bg-zinc-50/50 transition focus:outline-none"
                  >
                    <span>{faq.q}</span>
                    <span className={cn("text-xl text-ash transition-transform duration-200 transform", isOpen && "rotate-45")}>
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-ash leading-7 border-t border-black/5 pt-4 bg-zinc-50/20 animate-in fade-in duration-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <LandingFooter year={year} />
    </div>
  );
}
