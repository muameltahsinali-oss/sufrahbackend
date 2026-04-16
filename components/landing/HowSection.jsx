"use client";

import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Reveal } from "./Reveal";

function StepVisual({ variant }) {
  if (variant === 1) {
    return (
      <div className="relative h-20 w-20 flex items-center justify-center pointer-events-none mb-6 mt-2">
        {/* Document visual */}
        <div className="absolute inset-0 bg-violet-500/20 blur-xl rounded-full" />
        <div className="relative z-10 w-12 h-14 bg-white/10 border border-white/20 rounded-md backdrop-blur-md shadow-xl flex flex-col justify-start p-2 gap-1.5 transform rotate-[-8deg] transition-all duration-500 group-hover:rotate-0 group-hover:scale-110">
          <div className="w-full h-1.5 bg-violet-400/80 rounded-full" />
          <div className="w-3/4 h-1 bg-white/40 rounded-full" />
          <div className="w-full h-1 bg-white/30 rounded-full" />
          <div className="w-5/6 h-1 bg-white/30 rounded-full" />
        </div>
        <div className="absolute -right-2 -bottom-2 z-20 w-8 h-8 bg-zinc-900 border border-violet-500/40 rounded-full flex items-center justify-center shadow-lg transform rotate-[12deg] group-hover:-translate-y-1 transition duration-500">
           <span className="text-[12px]">✨</span>
        </div>
      </div>
    );
  }
  if (variant === 2) {
    return (
      <div className="relative h-20 w-20 flex items-center justify-center pointer-events-none mb-6 mt-2">
        {/* Palette / UI visual */}
        <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full" />
        <div className="relative z-10 w-14 h-12 bg-white/5 border border-cyan-500/30 rounded-xl backdrop-blur-md shadow-xl flex flex-col justify-between p-1.5 transform rotate-[5deg] transition duration-500 group-hover:rotate-0 group-hover:-translate-y-2">
           <div className="flex gap-1 justify-center">
             <div className="w-2.5 h-2.5 rounded-full bg-red-400/80 shadow-md" />
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 shadow-md" />
             <div className="w-2.5 h-2.5 rounded-full bg-violet-400/80 shadow-md" />
           </div>
           <div className="w-full h-5 rounded border border-white/10 bg-white/10 backdrop-blur-sm self-center flex items-center justify-center">
             <div className="w-6 h-1 bg-cyan-200/80 rounded-full" />
           </div>
        </div>
      </div>
    );
  }
  return (
    <div className="relative h-20 w-20 flex items-center justify-center pointer-events-none mb-6 mt-2">
      {/* QR Code / Share visual */}
      <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full" />
      <div className="relative z-10 flex gap-2">
         {/* Fake QR */}
         <div className="w-12 h-12 bg-white/90 border border-white/20 rounded-xl p-1.5 shadow-[0_0_20px_rgba(16,185,129,0.3)] transform transition duration-500 group-hover:scale-110">
            <div className="w-full h-full border-[3px] border-black/80 rounded-sm flex items-center justify-center relative">
               <div className="absolute top-0.5 left-0.5 w-2 h-2 border-[1.5px] border-black/80 rounded-xs" />
               <div className="absolute bottom-0.5 left-0.5 w-2 h-2 border-[1.5px] border-black/80 rounded-xs" />
               <div className="absolute top-0.5 right-0.5 w-2 h-2 border-[1.5px] border-black/80 rounded-xs" />
               <div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm animate-pulse" />
            </div>
         </div>
         {/* Live Ping */}
         <div className="absolute -top-3 -right-3 z-20 w-6 h-6 bg-emerald-500/20 border border-emerald-500/50 rounded-full flex items-center justify-center shadow-lg">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            <div className="w-2 h-2 bg-emerald-400 rounded-full absolute" />
         </div>
      </div>
    </div>
  );
}

const STEP_SHELL = [
  {
    frame: "rounded-3xl border border-dashed border-white/[0.12]",
    bg: "bg-white/[0.035] backdrop-blur-xl",
    shadow: "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
    delay: 0,
    dur: 0.8,
    y: 24,
  },
  {
    frame: "rounded-xl border border-white/[0.1]",
    bg: "bg-gradient-to-br from-white/[0.06] to-transparent backdrop-blur-md",
    shadow: "shadow-lg shadow-black/20",
    delay: 95,
    dur: 0.88,
    y: 32,
  },
  {
    frame: "rounded-2xl border border-emerald-500/15",
    bg: "bg-white/[0.04] backdrop-blur-2xl",
    shadow: "shadow-[0_12px_40px_-20px_rgba(16,185,129,0.15)]",
    delay: 190,
    dur: 0.76,
    y: 28,
  },
];

export function HowSection() {
  const { t, dir } = useI18n();
  const steps = [
    { title: t("landing.how.s1"), desc: t("landing.how.s1d"), icon: 1 },
    { title: t("landing.how.s2"), desc: t("landing.how.s2d"), icon: 2 },
    { title: t("landing.how.s3"), desc: t("landing.how.s3d"), icon: 3 },
  ];

  return (
    <section id="how" className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8" dir={dir}>
      <div className="pointer-events-none absolute left-[12%] top-1/3 hidden h-px w-16 bg-gradient-to-r from-transparent to-violet-500/30 lg:block" aria-hidden />

      <div className="relative mx-auto max-w-6xl lg:pr-8">
        <Reveal duration={0.68} y={20} ease="power3.out" className="text-center lg:max-w-2xl lg:text-start">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{t("landing.how.title")}</h2>
        </Reveal>

        <div className="mt-14 grid gap-8 md:grid-cols-3 md:items-start lg:gap-7">
          {steps.map((s, i) => {
            const shell = STEP_SHELL[i];
            return (
              <Reveal
                key={s.title}
                delay={shell.delay}
                duration={shell.dur}
                y={shell.y}
                ease={i === 1 ? "power2.inOut" : "power2.out"}
                className={cn(i === 1 && "md:mt-6", i === 2 && "md:-mt-2")}
              >
                <div
                  className={cn(
                    "group relative p-6 text-center transition duration-500 ease-out hover:border-white/30 hover:bg-white/[0.08] md:text-start flex flex-col md:items-start items-center",
                    shell.frame,
                    shell.bg,
                    shell.shadow,
                  )}
                >
                  {i === 0 ? (
                    <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-violet-400/60 blur-[3px]" aria-hidden />
                  ) : null}
                  <StepVisual variant={s.icon} />
                  <h3 className="text-[1.15rem] font-semibold tracking-wide text-white group-hover:text-violet-100 transition">{s.title}</h3>
                  <p className="mt-2.5 text-[0.9rem] leading-relaxed text-zinc-400 group-hover:text-zinc-300 transition">{s.desc}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
