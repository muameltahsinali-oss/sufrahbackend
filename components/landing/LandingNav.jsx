"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LanguageToggle } from "../ui/LanguageToggle";
import { BrandLogo } from "../ui/BrandLogo";
import { useI18n } from "../../lib/i18n/useI18n";
import { isAuthenticated } from "../../lib/auth";
import { cn } from "../ui/cn";
import { landingCtaPrimarySm, landingCtaSecondary } from "./ctaStyles";
import { isLandingSectionVisible } from "../../lib/landing/landingSections";

/**
 * @param {object} props
 * @param {string} [props.className]
 * @param {Record<string, boolean> | null | undefined} [props.sectionVisibility]
 */
export function LandingNav({ className, sectionVisibility = null }) {
  const pathname = usePathname();
  const { isAr } = useI18n();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const syncAuth = () => setLoggedIn(isAuthenticated());
    syncAuth();
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getLinkHref = (hash) => {
    return pathname === "/" ? hash : `/${hash}`;
  };

  const navLinks = [
    isLandingSectionVisible(sectionVisibility, "features")
      ? { href: getLinkHref("#features"), label: isAr ? "المميزات" : "Features" }
      : null,
    isLandingSectionVisible(sectionVisibility, "how_it_works")
      ? { href: getLinkHref("#how-it-works"), label: isAr ? "كيف تعمل" : "How It Works" }
      : null,
    isLandingSectionVisible(sectionVisibility, "showcase")
      ? { href: getLinkHref("#showcase"), label: isAr ? "قوائم حية" : "Live Menus" }
      : null,
    isLandingSectionVisible(sectionVisibility, "pricing")
      ? { href: "/pricing", label: isAr ? "الأسعار" : "Pricing" }
      : null,
  ].filter(Boolean);

  return (
    <header
      className={cn(
        "sticky top-0 z-45 w-full transition-all duration-300",
        scrolled
          ? "border-b border-brand/15 bg-paper/95 shadow-md backdrop-blur-lg"
          : "border-b border-brand/10 bg-paper/90 shadow-sm backdrop-blur-md",
        className
      )}
    >
      <div className="h-[3px] w-full bg-brand animate-pulse duration-[3000ms]" />

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center transition hover:opacity-90">
          <BrandLogo isAr={isAr} priority />
        </Link>

        <nav className="hidden items-center gap-1.5 text-sm font-medium text-ash lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="transition-all duration-200 hover:text-brand px-3 py-1.5 rounded-lg hover:bg-brand/5"
            >
              {l.label}
            </Link>
          ))}

          <Link
            href={loggedIn ? "/dashboard" : "/auth/register"}
            className={cn(landingCtaPrimarySm, "shadow-md hover:shadow-brand/20 ms-2")}
          >
            {loggedIn
              ? isAr ? "لوحة التحكم" : "Dashboard"
              : isAr ? "ابدأ الآن" : "Get started"}
          </Link>
          <LanguageToggle variant="icon" className="ms-1" />
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageToggle variant="icon" />
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="relative z-50 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white text-ink transition duration-300 hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-brand/20"
            aria-expanded={mobileNavOpen}
            aria-label={isAr ? "القائمة" : "Menu"}
          >
            <span className="sr-only">{isAr ? "القائمة" : "Menu"}</span>
            {mobileNavOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileNavOpen && (
        <div className="border-t border-brand/10 bg-paper/95 backdrop-blur-lg px-4 py-6 sm:px-6 lg:hidden shadow-xl animate-in slide-in-from-top-5 duration-200">
          <nav className="flex flex-col gap-1 text-base font-semibold text-graphite">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-4 py-3 hover:bg-brand/5 hover:text-brand transition duration-200"
              >
                {l.label}
              </Link>
            ))}

            <div className="my-3 border-t border-brand/5" />

            <div className="flex flex-col gap-2">
              <Link
                href={loggedIn ? "/dashboard" : "/auth/register"}
                className={cn("w-full justify-center shadow-md py-3 text-sm font-bold", landingCtaPrimarySm)}
                onClick={() => setMobileNavOpen(false)}
              >
                {loggedIn
                  ? isAr ? "لوحة التحكم" : "Dashboard"
                  : isAr ? "ابدأ الآن" : "Get started"}
              </Link>

              {!loggedIn && (
                <Link
                  href="/auth/login"
                  className={cn("w-full justify-center py-3 text-sm font-semibold", landingCtaSecondary)}
                  onClick={() => setMobileNavOpen(false)}
                >
                  {isAr ? "تسجيل الدخول" : "Sign in"}
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
