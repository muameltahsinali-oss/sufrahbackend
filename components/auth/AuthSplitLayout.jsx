"use client";

import Link from "next/link";
import { BrandLogo } from "../ui/BrandLogo";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";

export default function AuthSplitLayout({ children }) {
  const { t, dir, isAr } = useI18n();

  return (
    <div
      className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-0 sm:p-4 md:p-6 lg:p-8"
      dir={dir}
    >
      <div className="w-full max-w-5xl bg-white rounded-none sm:rounded-[2rem] shadow-soft sm:shadow-card border-0 sm:border border-zinc-100/80 overflow-hidden grid lg:grid-cols-[42fr_58fr] min-h-[640px] p-0 sm:p-3 sm:gap-6">
        {/* Left Side: Large Visual Panel (Hidden on mobile) */}
        <aside
          className="relative hidden lg:flex rounded-[1.75rem] p-8 flex-col justify-between text-white select-none overflow-hidden"
          style={{
            background: "radial-gradient(at 0% 0%, rgba(220, 37, 33, 0.95) 0%, transparent 60%), radial-gradient(at 100% 0%, rgba(232, 168, 69, 0.8) 0%, transparent 50%), radial-gradient(at 0% 100%, rgba(17, 19, 21, 0.95) 0%, transparent 60%), radial-gradient(at 100% 100%, rgba(220, 37, 33, 0.85) 0%, transparent 60%), radial-gradient(at 50% 50%, rgba(201, 123, 92, 0.6) 0%, transparent 70%)",
            backgroundColor: "#dc2521",
          }}
          aria-label={t("auth.split.asideLabel") || "About Tawlah"}
        >
          {/* Glassmorphic decorative blobs */}
          <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-white/5 blur-2xl pointer-events-none"></div>
          <div className="absolute bottom-1/3 right-1/4 w-48 h-48 rounded-full bg-white/5 blur-3xl pointer-events-none"></div>
          <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px] pointer-events-none"></div>
          <div className="absolute inset-0 safrah-noise pointer-events-none"></div>

          {/* Top: Brand Logo / Visual */}
          <div className="relative z-10">
            <BrandLogo isAr={isAr} onDark={true} className="max-h-9" />
          </div>

          {/* Bottom: Welcome text & tagline in a glassmorphic container */}
          <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 shadow-lg mt-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-100 mb-2">
              {isAr ? "أهلاً بك في طاولة" : "Welcome to Tawlah"}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold leading-snug text-white font-display">
              {t("auth.split.headline")}
            </h2>
            <p className="mt-2 text-sm text-zinc-100 font-sans leading-relaxed">
              {t("auth.split.sub")}
            </p>
          </div>
        </aside>

        {/* Right Side: Form */}
        <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:p-12 min-h-[560px]">
          {/* Top header navigation */}
          <div className="flex items-center justify-between w-full mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-500 hover:text-zinc-800 transition"
            >
              <span className={isAr ? "rotate-180" : ""}>←</span>
              <span>{t("auth.split.backHome")}</span>
            </Link>
            <LanguageToggle variant="icon" />
          </div>

          {/* Children: Form inputs */}
          <main className="flex-1 flex flex-col justify-center">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
