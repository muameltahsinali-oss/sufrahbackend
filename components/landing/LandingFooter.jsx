"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { BrandLogo } from "../ui/BrandLogo";

export function LandingFooter({ className, year }) {
  const { dir, isAr } = useI18n();
  const pathname = usePathname();

  const getLinkHref = (hash) => {
    return pathname === "/" ? hash : `/${hash}`;
  };

  const navLinks = [
    { href: getLinkHref("#how-it-works"), label: isAr ? "كيف تعمل" : "How It Works" },
    { href: getLinkHref("#features"), label: isAr ? "المميزات" : "Features" },
    { href: "/pricing", label: isAr ? "الأسعار" : "Pricing" },
    { href: "/contact-us", label: isAr ? "تواصل معنا" : "Contact Us" },
  ];

  return (
    <footer
      className={cn(
        "relative text-white overflow-hidden select-none border-t border-white/5",
        className
      )}
      style={{
        background: "radial-gradient(circle at 50% 100%, rgba(220, 37, 33, 0.28) 0%, rgba(232, 168, 69, 0.04) 40%, transparent 70%)",
        backgroundColor: "#07080a",
      }}
      dir={dir}
    >
      {/* Noise and top border overlay */}
      <div className="absolute inset-0 safrah-noise opacity-[0.03] pointer-events-none" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-8 lg:px-12 relative z-10">
        
        {/* Top Header Block */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand flex items-center gap-2">
            <span className="h-1 w-4 rounded-full bg-brand animate-pulse" />
            {isAr ? "تواصل معنا" : "Contact Us"}
          </p>
          <h2 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl md:text-5xl max-w-3xl leading-tight">
            <span>
              {isAr ? "مهتم بالعمل معنا، " : "Interested in working together, "}
            </span>
            <span className="text-white/40">
              {isAr 
                ? "تجربة المنصة أو ببساطة معرفة المزيد؟" 
                : "trying the platform or simply learning more?"}
            </span>
          </h2>
        </div>

        {/* Middle Details Grid */}
        <div className="mt-14 grid gap-10 md:grid-cols-2 md:items-end border-b border-white/5 pb-12">
          {/* Left: support email */}
          <div className="space-y-2">
            <p className="text-xs text-white/40 uppercase tracking-[0.14em] font-semibold">
              {isAr ? "تواصل معنا عبر البريد:" : "Contact us at:"}
            </p>
            <a 
              href="mailto:support@tawlah.rest" 
              className="inline-flex items-center gap-1 text-xl sm:text-2xl font-bold text-white hover:text-brand transition duration-300 group"
            >
              <span>support@tawlah.rest</span>
              <span className="transform translate-y-px transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </a>
          </div>

          {/* Right: navigation links */}
          <nav className="flex flex-wrap gap-x-6 gap-y-3 md:justify-end">
            {navLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-white/60 hover:text-white transition duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Section: Huge Logo Wordmark & Meta */}
        <div className="mt-16 space-y-12">
          {/* Massive Wordmark Logo */}
          <div className="flex items-center justify-start overflow-hidden">
            <BrandLogo 
              isAr={isAr} 
              onDark={true} 
              className="!max-h-none h-16 sm:h-20 md:h-24 w-auto text-white/95 object-left" 
            />
          </div>

          {/* Copyright & Iraqi localized tag */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5 pt-8 text-xs text-white/40">
            <div className="flex flex-wrap items-center gap-3">
              <span>{isAr ? `© ${year} طاولة. جميع الحقوق محفوظة.` : `© ${year} Tawlah. All rights reserved.`}</span>
              <span className="hidden sm:inline text-white/10">•</span>
              <span className="font-semibold text-white/50 hover:text-brand transition duration-300">
                {isAr ? "صُنع بحب في العراق 🇮🇶" : "Made with ❤️ in Iraq 🇮🇶"}
              </span>
            </div>
            {/* Social Link Texts */}
            <div className="flex items-center gap-5">
              <a href="#" className="hover:text-white transition">{isAr ? "لينكد إن" : "LinkedIn"}</a>
              <a href="#" className="hover:text-white transition">{isAr ? "إنستغرام" : "Instagram"}</a>
              <a href="#" className="hover:text-white transition">{isAr ? "تويتر / X" : "Twitter / X"}</a>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
