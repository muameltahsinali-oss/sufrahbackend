"use client";

import { cn } from "../../../../components/ui/cn";
import { HeroBadgeArea, HeroContactRow, HeroCoverBackdrop, HeroCtaButton, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";

export default function PizzaItalianHero(props) {
  const { builderEnabled, onOpenMenu, onOpenReviews } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;

  return (
    <section
      className="group relative overflow-hidden rounded-[var(--safrah-radius)] border-2 border-red-800/20 bg-[#fffaf5] p-4 shadow-soft sm:p-5"
      style={{
        backgroundImage:
          "repeating-linear-gradient(135deg, rgba(185,28,28,0.03) 0px, rgba(185,28,28,0.03) 2px, transparent 2px, transparent 8px)",
      }}
    >
      <HeroCoverBackdrop cover={hero.cover} overlayClassName="bg-gradient-to-t from-[#fffaf5]/95 via-[#fffaf5]/55 to-transparent" />
      <div
        className="pointer-events-none absolute inset-x-4 top-0 h-1 rounded-b-full bg-gradient-to-r from-red-700 via-amber-600 to-lime-600 opacity-80"
        aria-hidden
      />
      <div className="relative z-[1] space-y-3">
        <div className="flex items-start gap-3">
          <HeroLogoChip
            logo={hero.logo}
            menuName={hero.menuName}
            className="rounded-lg border-red-200/80 bg-white text-red-900 shadow-sm ring-2 ring-lime-600/15 transition-transform duration-300 group-hover:-rotate-1"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <HeroBadgeArea
              badge={hero.badge}
              location={hero.location}
              badgeClassName="border-red-200 bg-white/90"
              locationClassName="border-red-200 bg-white/90"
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
              titleClassName="font-serif text-[27px] leading-tight tracking-tight"
              subtitleClassName="font-serif text-sm leading-relaxed"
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
            className={cn(
              "bg-red-700 hover:bg-red-800",
              !hero.motionOff ? "transition-transform hover:scale-[1.02] active:scale-[0.98]" : null,
            )}
            style={{ color: colors.cta }}
          />
          <span className="rounded-full border border-lime-700/25 bg-lime-50 px-3 py-1 text-xs font-medium" style={{ color: colors.badge }}>
            🍕 طازج من الفرن
          </span>
        </div>

        <HeroContactRow
          phone={hero.phone}
          wa={hero.wa}
          ratingText={hero.ratingText}
          onOpenReviews={onOpenReviews}
          buttonClassName="border-red-200 bg-white/85 hover:bg-white"
          ratingClassName="border-red-200 bg-white/90"
          contactTextColor={colors.contact}
          ratingTextColor={colors.rating}
          waClassName="bg-lime-700 text-white hover:bg-lime-800"
        />
      </div>
    </section>
  );
}
