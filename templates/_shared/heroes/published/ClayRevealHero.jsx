"use client";

import { useState } from "react";
import { HeroBadgeArea, HeroContactRow, HeroCoverBackdrop, HeroCtaButton, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";
import HeroClocheReveal from "./HeroClocheReveal";

export default function ClayRevealHero(props) {
  const { builderEnabled, onOpenMenu, onOpenReviews } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;
  const [revealDone, setRevealDone] = useState(hero.motionOff);

  return (
    <section className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-emerald-50 p-4 shadow-soft sm:p-5">
      <HeroCoverBackdrop cover={hero.cover} overlayClassName="bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.7),rgba(255,255,255,0.15)_45%,rgba(255,255,255,0.75)_100%)]" />

      <HeroClocheReveal active={!hero.motionOff} onDone={() => setRevealDone(true)} />

      <div
        className="relative z-[1] space-y-3 transition-all duration-500"
        style={{
          opacity: revealDone ? 1 : 0,
          transform: revealDone ? "translateY(0px)" : "translateY(8px)",
        }}
      >
        <div className="flex items-start gap-3">
          <HeroLogoChip
            logo={hero.logo}
            menuName={hero.menuName}
            className="rounded-[20px] border-violet-200 bg-white/85 text-zinc-700"
          />
          <div className="min-w-0 flex-1">
            <HeroBadgeArea
              badge={hero.badge}
              location={hero.location}
              className="mb-1"
              badgeClassName="border-violet-200 bg-white/85"
              locationClassName="border-violet-200 bg-white/85"
              badgeStyle={{ color: colors.badge }}
              locationStyle={{ color: colors.location }}
              builderEnabled={builderEnabled}
              onCommitBadge={(value) => hero.commitExtra("heroBadge", value)}
              onCommitLocation={(value) => hero.commitExtra("heroLocation", value)}
            />
            <HeroTitleBlock
              title={hero.title}
              subtitle={hero.subtitle}
              builderEnabled={builderEnabled}
              titleClassName="text-[27px] tracking-tight"
              subtitleClassName=""
              titleStyle={{ color: colors.title }}
              subtitleStyle={{ color: colors.subtitle }}
              onCommitTitle={(value) => hero.commitExtra("heroTitle", String(value || ""))}
              onCommitSubtitle={(value) => hero.commitExtra("heroSubtitle", String(value || ""))}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <HeroCtaButton
            label={hero.ctaLabel || "اكتشف القائمة"}
            onClick={() => onOpenMenu?.()}
            className="bg-violet-600 hover:bg-violet-700"
            style={{ color: colors.cta }}
          />
          <HeroCtaButton
            label="التقييمات"
            onClick={() => onOpenReviews?.()}
            className="border border-violet-200 bg-white/85 hover:bg-white"
            style={{ color: colors.badge }}
          />
        </div>

        <HeroContactRow
          phone={hero.phone}
          wa={hero.wa}
          ratingText={hero.ratingText}
          onOpenReviews={onOpenReviews}
          buttonClassName="border-violet-200 bg-white/80 hover:bg-white"
          ratingClassName="border-violet-200 bg-white/85"
          contactTextColor={colors.contact}
          ratingTextColor={colors.rating}
          waClassName="bg-emerald-500 text-white hover:opacity-95"
        />
      </div>
    </section>
  );
}
