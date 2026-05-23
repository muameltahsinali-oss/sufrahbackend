"use client";

import { cn } from "../../../../components/ui/cn";
import { HeroBadgeArea, HeroContactRow, HeroCoverBackdrop, HeroCtaButton, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";

export default function FastFoodModernHero(props) {
  const {
    menu,
    builderEnabled,
    onOpenReviews,
    onOpenMenu,
  } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;

  return (
    <section className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-rose-200 bg-gradient-to-br from-white via-rose-50 to-amber-100 p-4 shadow-soft sm:p-5">
      <HeroCoverBackdrop cover={hero.cover} overlayClassName="bg-gradient-to-t from-white/92 via-white/55 to-transparent" />
      <div className="relative z-[1] space-y-3">
        <div className="flex items-start gap-3">
          <HeroLogoChip
            logo={hero.logo}
            menuName={hero.menuName}
            className="rounded-2xl border-rose-200 bg-white/85 text-zinc-700 shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <HeroBadgeArea
              badge={hero.badge}
              location={hero.location}
              className="mb-1"
              badgeClassName="border-rose-200 bg-white/85"
              locationClassName="border-rose-200 bg-white/85"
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
            className={cn(
              "bg-[var(--safrah-primary)] shadow-sm hover:opacity-95",
              !hero.motionOff ? "animate-[pulse_2.8s_ease-in-out_infinite]" : null,
            )}
            style={{ color: colors.cta }}
          />
          {menu?.city ? (
            <span className="rounded-full border border-rose-200 bg-white/80 px-3 py-1 text-xs" style={{ color: colors.contact }}>
              {menu.city}
            </span>
          ) : null}
        </div>

        <HeroContactRow
          phone={hero.phone}
          wa={hero.wa}
          ratingText={hero.ratingText}
          onOpenReviews={onOpenReviews}
          buttonClassName="border-rose-200 bg-white/75 hover:bg-white"
          ratingClassName="border-rose-200 bg-white/85"
          contactTextColor={colors.contact}
          ratingTextColor={colors.rating}
          waClassName="bg-emerald-500 text-white hover:opacity-95"
        />
      </div>
    </section>
  );
}
