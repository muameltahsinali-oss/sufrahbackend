"use client";

import { cn } from "../../../../components/ui/cn";
import { HeroBadgeArea, HeroContactRow, HeroCoverBackdrop, HeroCtaButton, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";

export default function UniversalHero(props) {
  const { builderEnabled, onOpenMenu, onOpenReviews } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;

  return (
    <section className="group relative overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200 bg-gradient-to-br from-white via-zinc-50 to-zinc-100 p-4 shadow-soft transition-shadow hover:shadow-md sm:p-5">
      <HeroCoverBackdrop cover={hero.cover} overlayClassName="bg-gradient-to-t from-white/95 via-white/60 to-white/30" />
      <div
        className="pointer-events-none absolute -end-6 -top-6 h-24 w-24 rounded-full bg-[var(--safrah-primary)]/10 blur-2xl transition-transform duration-700 group-hover:scale-110"
        aria-hidden
      />
      <div className="relative z-[1] space-y-3">
        <div className="flex items-start gap-3">
          <HeroLogoChip
            logo={hero.logo}
            menuName={hero.menuName}
            className="rounded-xl border-zinc-200 bg-white/90 text-zinc-700 shadow-sm transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <HeroBadgeArea
              badge={hero.badge}
              location={hero.location}
              badgeClassName="border-zinc-200 bg-white/90"
              locationClassName="border-zinc-200 bg-white/90"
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
              titleClassName="text-[26px] leading-tight tracking-tight sm:text-[28px]"
              subtitleClassName="text-sm leading-relaxed"
              titleStyle={{ color: colors.title }}
              subtitleStyle={{ color: colors.subtitle }}
              onCommitTitle={(value) => hero.commitExtra("heroTitle", String(value || ""))}
              onCommitSubtitle={(value) => hero.commitExtra("heroSubtitle", String(value || ""))}
            />
          </div>
        </div>

        <HeroCtaButton
          label={hero.ctaLabel || "تصفح القائمة"}
          onClick={() => onOpenMenu?.()}
          className={cn(
            "bg-[var(--safrah-primary)] shadow-sm hover:opacity-95",
            !hero.motionOff ? "transition-transform hover:scale-[1.02] active:scale-[0.98]" : null,
          )}
          style={{ color: colors.cta }}
        />

        <HeroContactRow
          phone={hero.phone}
          wa={hero.wa}
          ratingText={hero.ratingText}
          onOpenReviews={onOpenReviews}
          buttonClassName="border-zinc-200 bg-white/85 hover:bg-white"
          ratingClassName="border-zinc-200 bg-white/90"
          contactTextColor={colors.contact}
          ratingTextColor={colors.rating}
          waClassName="bg-emerald-600 text-white hover:bg-emerald-700"
        />
      </div>
    </section>
  );
}
