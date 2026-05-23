"use client";

import { HeroBadgeArea, HeroContactRow, HeroCoverBackdrop, HeroCtaButton, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";

export default function BakeryHero(props) {
  const { builderEnabled, onOpenMenu, onOpenReviews } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;

  return (
    <section className="relative overflow-hidden rounded-[calc(var(--safrah-radius)+8px)] border border-amber-300 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 p-4 shadow-soft sm:p-5">
      <HeroCoverBackdrop cover={hero.cover} overlayClassName="bg-gradient-to-t from-amber-50/95 via-amber-50/55 to-transparent" />
      <div className="relative z-[1] space-y-3">
        <div className="flex items-start gap-3">
          <HeroLogoChip
            logo={hero.logo}
            menuName={hero.menuName}
            className="rounded-2xl border-amber-300 bg-white/85 text-amber-800"
          />
          <div className="min-w-0 flex-1">
            <HeroBadgeArea
              badge={hero.badge}
              location={hero.location}
              className="mb-1"
              badgeClassName="border-amber-300 bg-white/80"
              locationClassName="border-amber-300 bg-white/80"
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
            label={hero.ctaLabel || "اطلب الآن"}
            onClick={() => onOpenMenu?.()}
            className="bg-amber-600 hover:bg-amber-700"
            style={{ color: colors.cta }}
          />
          <span className="rounded-full border border-amber-300 bg-white/75 px-3 py-1 text-xs" style={{ color: colors.subtitle }}>
            خبز يومي طازج
          </span>
        </div>

        <HeroContactRow
          phone={hero.phone}
          wa={hero.wa}
          ratingText={hero.ratingText}
          onOpenReviews={onOpenReviews}
          buttonClassName="border-amber-300 bg-white/75 hover:bg-white"
          ratingClassName="border-amber-300 bg-white/85"
          contactTextColor={colors.contact}
          ratingTextColor={colors.rating}
          waClassName="bg-emerald-500 text-white hover:opacity-95"
        />
      </div>
    </section>
  );
}
