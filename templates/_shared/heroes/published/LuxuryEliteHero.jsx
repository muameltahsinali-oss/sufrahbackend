"use client";

import { HeroBadgeArea, HeroContactRow, HeroCoverBackdrop, HeroCtaButton, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";

export default function LuxuryEliteHero(props) {
  const { builderEnabled, onOpenMenu, onOpenReviews } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;

  return (
    <section className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-amber-300/35 bg-zinc-950 p-4 text-amber-50 shadow-soft sm:p-5">
      <HeroCoverBackdrop
        cover={hero.cover}
        overlayClassName="bg-[linear-gradient(140deg,rgba(10,10,10,0.85),rgba(10,10,10,0.5)_45%,rgba(10,10,10,0.92))]"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-amber-200/25 via-amber-100/10 to-transparent" aria-hidden />
      <div className="relative z-[1] space-y-3">
        <div className="flex items-start gap-3">
          <HeroLogoChip
            logo={hero.logo}
            menuName={hero.menuName}
            className="rounded-xl border-amber-300/40 bg-white/5 text-amber-100"
          />
          <div className="min-w-0 flex-1">
            <HeroBadgeArea
              badge={hero.badge}
              location={hero.location}
              className="mb-1"
              badgeClassName="border-amber-300/35 bg-amber-100/10"
              locationClassName="border-amber-300/35 bg-amber-100/10"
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
              titleClassName="text-[28px] tracking-tight"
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
            label={hero.ctaLabel || "ابدأ الطلب"}
            onClick={() => onOpenMenu?.()}
            className="bg-amber-300 hover:bg-amber-200"
            style={{ color: colors.cta }}
          />
          <HeroCtaButton
            label="معرض الأصناف"
            onClick={() => onOpenMenu?.()}
            className="border border-amber-300/35 bg-white/5 hover:bg-white/10"
            style={{ color: colors.title }}
          />
        </div>

        <HeroContactRow
          phone={hero.phone}
          wa={hero.wa}
          ratingText={hero.ratingText}
          onOpenReviews={onOpenReviews}
          buttonClassName="border-amber-300/35 bg-white/5 hover:bg-white/10"
          ratingClassName="border-amber-300/35 bg-amber-100/10"
          contactTextColor={colors.contact}
          ratingTextColor={colors.rating}
          waClassName="bg-amber-300 text-zinc-950 hover:bg-amber-200"
        />
      </div>
    </section>
  );
}
