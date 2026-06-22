"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { MALL_PLAN_PRICING } from "../../lib/saas/planContract";
import { cn } from "../ui/cn";
import { landingCtaPrimary, landingCtaSecondary } from "./ctaStyles";

const highlights = [
  {
    en: "One QR for every restaurant in the mall",
    ar: "QR واحد لكل مطاعم المول",
  },
  {
    en: "Featured & sponsored placements",
    ar: "عروض مميزة وإعلانات داخل المول",
  },
  {
    en: "Tenant dashboards per brand",
    ar: "لوحة تحكم لكل مطعم داخل المول",
  },
  {
    en: "Announcements & mall-wide analytics",
    ar: "إعلانات وتحليلات على مستوى المول",
  },
];

export function FoodCourtSection() {
  const { locale, dir, isAr } = useI18n();
  const L = (v) => (typeof v === "string" ? v : v?.[locale] ?? v?.en ?? "");
  const basic = MALL_PLAN_PRICING.mall_basic;
  const pro = MALL_PLAN_PRICING.mall_pro;

  return (
    <section id="food-court" className="border-t border-black/5 bg-gradient-to-b from-white via-mist/30 to-paper">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8" data-reveal>
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              {isAr ? "للمولات ومناطق الطعام" : "For malls & food courts"}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {isAr
                ? "منصة واحدة لإدارة مطاعم المول وتجربة الزائر"
                : "One platform to run mall restaurants and the guest experience"}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-ash">
              {isAr
                ? "أضف المطاعم، نظّم التصنيفات، شارك QR واحد، وروّج للعروض — مع لوحة تحكم لكل علامة داخل المول."
                : "Add restaurants, organize categories, share one QR, and promote offers — with a dashboard for every brand inside your mall."}
            </p>

            <ul className="mt-6 space-y-2.5">
              {highlights.map((item) => (
                <li key={item.en} className="flex items-start gap-2 text-sm text-graphite">
                  <span className="mt-0.5 font-semibold text-brand">✓</span>
                  <span>{L(item)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/auth/register" className={cn(landingCtaPrimary)} data-hover="button">
                {isAr ? "ابدأ كمالك مول" : "Start as mall owner"}
              </Link>
              <Link href="/mall-dashboard" className={cn(landingCtaSecondary)} data-hover="button">
                {isAr ? "لوحة إدارة المول" : "Mall dashboard"}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              {isAr ? "خطط المول السنوية" : "Annual mall plans"}
            </p>
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-black/8 bg-mist/30 p-4">
                <p className="text-sm font-semibold text-ink">{isAr ? basic.name.ar : basic.name.en}</p>
                <p className="mt-1 text-2xl font-bold text-brand">
                  {formatMenuCurrency(basic.priceIqdAnnual, "IQD", isAr ? "ar" : "en")}
                  <span className="ms-1 text-sm font-medium text-ash">/ {isAr ? "سنة" : "year"}</span>
                </p>
                <p className="mt-2 text-xs text-ash">
                  {isAr ? "حتى 15 مطعم · 5 عروض" : "Up to 15 restaurants · 5 promotions"}
                </p>
              </div>
              <div className="rounded-xl border border-brand/25 bg-brand/5 p-4">
                <p className="text-sm font-semibold text-ink">{isAr ? pro.name.ar : pro.name.en}</p>
                <p className="mt-1 text-2xl font-bold text-brand">
                  {formatMenuCurrency(pro.priceIqdAnnual, "IQD", isAr ? "ar" : "en")}
                  <span className="ms-1 text-sm font-medium text-ash">/ {isAr ? "سنة" : "year"}</span>
                </p>
                <p className="mt-2 text-xs text-ash">
                  {isAr ? "حتى 40 مطعم · 20 عرض · تحليلات" : "Up to 40 restaurants · 20 promotions · analytics"}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs text-ash">
              {isAr
                ? "تجربة عامة للمول تبقى متاحة 7 أيام بعد انتهاء الاشتراك قبل الإخفاء."
                : "Public mall pages stay live for 7 days after subscription expiry before hiding."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
