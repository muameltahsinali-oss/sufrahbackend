"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { Reveal } from "./Reveal";

export function FinalCtaSection() {
  const { t, dir } = useI18n();

  return (
    <section className="relative px-4 pb-24 pt-16 sm:px-6 lg:px-8 overflow-hidden" dir={dir}>
      <div className="pointer-events-none absolute bottom-8 left-1/4 h-px w-20 bg-gradient-to-r from-transparent to-cyan-400/25" aria-hidden />
      
      {/* Dynamic ambient blobs */}
      <div className="pointer-events-none absolute top-1/2 left-[15%] h-[400px] w-[400px] -translate-y-1/2 -translate-x-1/2 rounded-full bg-violet-600/15 blur-[100px]" aria-hidden />
      <div className="pointer-events-none absolute top-1/4 right-[5%] h-[300px] w-[300px] translate-x-1/4 rounded-full bg-cyan-500/10 blur-[80px]" aria-hidden />

      <Reveal duration={0.88} y={34} ease="power3.out">
        <div className="relative mx-auto max-w-4xl">
          {/* Floating Decorators (Desktop) */}
          <div className="absolute -right-8 -top-12 z-20 hidden lg:flex h-[5.5rem] w-[5.5rem] animate-[safrahLandingFloat_6s_ease-in-out_infinite] items-center justify-center rounded-[1.75rem] border border-white/[0.15] bg-gradient-to-br from-white/10 to-transparent shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] backdrop-blur-xl rotate-[12deg]">
            <span className="text-[2.75rem] drop-shadow-xl filter pb-1">🍔</span>
            <div className="absolute inset-0 rounded-[1.75rem] border border-white/5 mix-blend-overlay" />
          </div>
          <div className="absolute -left-10 bottom-6 z-20 hidden lg:flex h-[4.5rem] w-[4.5rem] animate-[safrahLandingFloat_8s_ease-in-out_infinite_reverse] items-center justify-center rounded-full border border-white/[0.15] bg-gradient-to-br from-white/10 to-transparent shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] backdrop-blur-xl -rotate-[15deg]">
            <span className="text-[2.2rem] drop-shadow-xl filter pb-1">🚀</span>
          </div>

          <div className="safrah-glass-cta relative overflow-hidden rounded-[2rem] border border-white/[0.1] bg-gradient-to-br from-violet-600/20 via-zinc-900/60 to-zinc-950/90 px-6 py-16 text-center shadow-2xl backdrop-blur-2xl sm:px-12 motion-reduce:rotate-0 lg:rotate-[0.5deg]">
            <div className="safrah-noise absolute inset-0 opacity-[0.03]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(167,139,250,0.3),transparent)]" />
            <div className="absolute top-0 inset-x-20 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            
            <div className="relative z-10">
              <h2 className="text-balance text-[2rem] font-bold tracking-tight text-white sm:text-[2.75rem] leading-tight">
                {t("landing.final.title")}
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[1.05rem] text-zinc-400 leading-relaxed">
                {t("landing.final.sub")}
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/auth/register?next=%2Fdashboard%2Fcreate" className="safrah-cta-primary min-h-[3.25rem] px-12 text-[1rem]">
                  {t("landing.final.cta")}
                </Link>
                <div className="text-xs text-zinc-500 font-medium tracking-wide uppercase px-4 py-2 border border-white/5 rounded-full bg-white/5">
                  {t("landing.noCardRequired")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
