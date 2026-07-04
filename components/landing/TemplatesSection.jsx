"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";
import { Reveal } from "./Reveal";
import {
  TemplatePreviewClayReveal,
  TemplatePreviewDishEditorial,
  TemplatePreviewSocialStory,
} from "./TemplatePreviewFrames";

const PREVIEWS = {
  "social-story": TemplatePreviewSocialStory,
  "dish-editorial": TemplatePreviewDishEditorial,
  "clay-reveal": TemplatePreviewClayReveal,
};

const CARD_SHELL = [
  {
    frame: "rounded-[1.15rem] sm:rounded-[1.35rem]",
    border: "border border-white/10",
    shadow: "shadow-[0_20px_50px_-24px_rgba(0,0,0,0.55)]",
    hoverGlow: "group-hover:shadow-[0_28px_60px_-20px_rgba(139,92,246,0.35)]",
    rotate: "lg:-rotate-[1.2deg]",
    y: 26,
    dur: 0.78,
    titleKey: "landing.templates.story",
    ctaClass: "text-violet-300/95 hover:text-violet-200",
  },
  {
    frame: "rounded-2xl",
    border: "border border-white/[0.12]",
    shadow: "shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]",
    hoverGlow: "group-hover:shadow-[0_32px_70px_-24px_rgba(255,255,255,0.12)]",
    rotate: "lg:translate-y-8 lg:rotate-[0.5deg]",
    y: 34,
    dur: 0.92,
    titleKey: "landing.templates.editorial",
    ctaClass: "text-zinc-200/90 hover:text-white",
  },
  {
    frame: "rounded-3xl",
    border: "border border-violet-400/25 ring-1 ring-inset ring-white/[0.05]",
    shadow: "shadow-[0_18px_48px_-20px_rgba(139,92,246,0.25)]",
    hoverGlow: "group-hover:shadow-[0_26px_56px_-18px_rgba(16,185,129,0.28)]",
    rotate: "lg:rotate-[1deg]",
    y: 30,
    dur: 0.82,
    titleKey: "landing.templates.interactive",
    ctaClass: "text-emerald-300/90 hover:text-emerald-200",
  },
];

export function TemplatesSection() {
  const { t, dir } = useI18n();

  const ids = ["social-story", "dish-editorial", "clay-reveal"];

  return (
    <section id="templates" className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8" dir={dir}>
      <div className="pointer-events-none absolute right-[8%] top-12 hidden h-24 w-24 rounded-full bg-violet-500/10 blur-3xl lg:block" aria-hidden />
      <div className="pointer-events-none absolute bottom-24 left-[5%] h-16 w-16 rounded-full border border-white/[0.06] opacity-40" aria-hidden />

      <div className="relative mx-auto max-w-6xl lg:pl-4 lg:pr-2">
        <Reveal duration={0.72} y={22} ease="power3.out" className="lg:ms-6">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">{t("landing.templates.title")}</h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-500 sm:text-[15px]">{t("landing.templates.sub")}</p>
        </Reveal>

        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-20">
          {ids.map((id, i) => {
            const shell = CARD_SHELL[i];
            const Preview = PREVIEWS[id];
            const title = t(shell.titleKey);

            const innerCard = (
              <div
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden bg-zinc-950/30 backdrop-blur-md transition duration-500 ease-out will-change-transform",
                  shell.frame,
                  shell.border,
                  shell.shadow,
                  shell.hoverGlow,
                  "hover:-translate-y-1.5 hover:scale-[1.02]",
                  shell.rotate,
                )}
              >
                <div
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden",
                    i === 1 && "sm:min-h-[220px]",
                    i === 0 && "border-b border-white/[0.06]",
                    i === 2 && "border-b border-violet-500/10",
                  )}
                >
                  <Preview />
                </div>
                <div className={cn("flex flex-1 flex-col", i === 1 ? "p-6" : "p-5", i === 2 && "bg-gradient-to-t from-zinc-950/80 to-transparent")}>
                  <h3 className={cn("font-semibold text-white", i === 1 ? "text-xl" : "text-lg")}>{title}</h3>
                  <div className="mt-5">
                    <Link
                      href="/auth/register?next=%2Fdashboard%2Fcreate"
                      className={cn("inline-flex items-center text-sm font-medium transition", shell.ctaClass)}
                    >
                      {t("landing.templates.cta")}
                      <span className="ms-1 transition group-hover:translate-x-0.5 rtl:-scale-x-100" aria-hidden>
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            );

            return (
              <Reveal
                key={id}
                delay={60 + i * 110}
                duration={shell.dur}
                y={shell.y}
                ease={i === 1 ? "power3.out" : "power2.out"}
              >
                {innerCard}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
