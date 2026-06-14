"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { BrandLogo } from "../ui/BrandLogo";
import { landingCtaGhostOnDark, landingCtaPrimaryOnDarkSm } from "./ctaStyles";

const linkClass =
  "text-sm text-white/90 transition-colors duration-200 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35 rounded-sm";

export function LandingFooter({ className, year }) {
  const { t, dir, isAr } = useI18n();
  const pathname = usePathname();

  const getLinkHref = (hash) => {
    return pathname === "/" ? hash : `/${hash}`;
  };

  return (
    <footer
      className={cn(
        "relative border-t border-white/10 text-white overflow-hidden",
        className
      )}
      style={{
        background: "radial-gradient(circle at 50% 0%, rgba(220, 37, 33, 0.45) 0%, transparent 65%), radial-gradient(circle at 50% 100%, rgba(220, 37, 33, 0.38) 0%, transparent 60%), radial-gradient(at 0% 100%, rgba(232, 168, 69, 0.08) 0%, transparent 50%), radial-gradient(at 100% 100%, rgba(220, 37, 33, 0.15) 0%, transparent 50%)",
        backgroundColor: "#0a0a0c",
      }}
      dir={dir}
    >
      {/* Noise and accent line overlay */}
      <div className="absolute inset-0 safrah-noise opacity-[0.03] pointer-events-none" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Call to Action Banner */}
        <div className="mb-14 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <BrandLogo isAr={isAr} onDark className="max-h-8" />
              <p className="text-sm text-white/95 max-w-xl">
                {t("landing.footer.tagline")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/auth/register" className={cn(landingCtaPrimaryOnDarkSm, "font-bold px-6 py-2.5")}>
                {t("landing.cta.start")}
              </Link>
              <Link href="/contact-us" className={cn(landingCtaGhostOnDark, "font-semibold px-6 py-2.5")}>
                {t("landing.footer.link.contact")}
              </Link>
            </div>
          </div>
        </div>

        {/* Columns Grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          
          {/* Column 1: Brand details and Social links */}
          <div className="space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/85">
              {isAr ? "عن طاولة" : "About Tawlah"}
            </h3>
            <p className="text-xs leading-relaxed text-white/85 max-w-xs">
              {isAr 
                ? "منصة متكاملة تساعد المطاعم والمقاهي في العراق على إدارة وعرض قوائم الطعام الرقمية واستقبال الطلبات عبر الموبايل بكفاءة وسرعة." 
                : "An integrated platform helping restaurants and cafés in Iraq manage and display digital menus and receive mobile orders efficiently."}
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-4 pt-2">
              {/* Instagram */}
              <a href="#" className="text-white/75 hover:text-brand transition duration-200" aria-label="Instagram">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zm1.5-4.87h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </a>
              {/* X/Twitter */}
              <a href="#" className="text-white/75 hover:text-brand transition duration-200" aria-label="X / Twitter">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a href="#" className="text-white/75 hover:text-brand transition duration-200" aria-label="LinkedIn">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A2.395 2.395 0 0118.605 15.65h-2.396A2.395 2.395 0 0113.813 13.255v-2.396a2.395 2.395 0 012.396-2.395h2.396a2.395 2.395 0 012.396 2.395v2.396zM9 17V9m0 8h2m-2 0H7m2-8H7m2 0V7" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Product links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/85">
              {t("landing.footer.col.product")}
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/auth/register?next=%2Fdashboard%2Fcreate" className={linkClass}>
                  {t("landing.footer.link.create")}
                </Link>
              </li>
              <li>
                <Link href={getLinkHref("#features")} className={linkClass}>
                  {isAr ? "المميزات" : "Features"}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className={linkClass}>
                  {t("landing.footer.link.pricing")}
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className={linkClass}>
                  {t("landing.footer.link.contact")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Account & Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/85">
              {isAr ? "الحساب والدعم" : "Account & Support"}
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/auth/login" className={linkClass}>
                  {t("landing.nav.login")}
                </Link>
              </li>
              <li>
                <Link href="/auth/register" className={linkClass}>
                  {isAr ? "إنشاء حساب جديد" : "Create Account"}
                </Link>
              </li>
              <li>
                <a href="mailto:support@tawlah.rest" className={linkClass}>
                  {isAr ? "الدعم الفني والتشغيل" : "Technical Support"}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Policy */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/85">
              {isAr ? "قانوني" : "Legal"}
            </h3>
            <ul className="mt-4 space-y-3">
              <li className="text-xs text-white/80">
                {t("landing.footer.legalNote")}
              </li>
              <li>
                <Link href="/terms" className={linkClass}>
                  {isAr ? "شروط الخدمة" : "Terms of Service"}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className={linkClass}>
                  {isAr ? "سياسة الخصوصية" : "Privacy Policy"}
                </Link>
              </li>
              <li>
                <Link href="/acceptable-use" className={linkClass}>
                  {isAr ? "سياسة الاستخدام المقبول" : "Acceptable Use Policy"}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className={linkClass}>
                  {isAr ? "سياسة ملفات تعريف الارتباط" : "Cookie Policy"}
                </Link>
              </li>
              <li>
                <Link href="/data-processing" className={linkClass}>
                  {isAr ? "إشعار معالجة البيانات" : "Data Processing Notice"}
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Divider & Bottom details */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/75">
          <p>{t("landing.footer", { year })}</p>
          <p className="font-semibold tracking-wide text-white/90 hover:text-brand transition duration-300">
            {isAr ? "صُنع بحب في العراق 🇮🇶" : "Made with ❤️ in Iraq 🇮🇶"}
          </p>
        </div>

      </div>
    </footer>
  );
}
