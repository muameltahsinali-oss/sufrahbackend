"use client";

import { HeroBadge, HeroContactRow, HeroCoverBackdrop, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";

export default function DishEditorialHero(props) {
  const { builderEnabled, onOpenReviews } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;

  return (
    <section className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-300 bg-gradient-to-br from-white via-zinc-50 to-zinc-100 p-4 shadow-soft sm:p-6">
      <HeroCoverBackdrop cover={hero.cover} overlayClassName="bg-white/80" />
      <div className="relative z-[1] grid gap-4 sm:grid-cols-[1.1fr_0.9fr] sm:items-stretch">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <HeroLogoChip
              logo={hero.logo}
              menuName={hero.menuName}
              className="rounded-md border-zinc-300 bg-white text-zinc-700"
            />
            <HeroBadge badge={hero.badge} className="border-zinc-300 bg-white" style={{ color: colors.badge }} />
          </div>
          <HeroTitleBlock
            title={hero.title}
            subtitle={hero.subtitle}
            builderEnabled={builderEnabled}
            titleClassName="font-serif text-[31px] tracking-[-0.01em]"
            subtitleClassName="font-serif"
            titleStyle={{ color: colors.title }}
            subtitleStyle={{ color: colors.subtitle }}
            onCommitTitle={(value) => hero.commitExtra("heroTitle", String(value || ""))}
            onCommitSubtitle={(value) => hero.commitExtra("heroSubtitle", String(value || ""))}
          />
          <HeroContactRow
            phone={hero.phone}
            wa={hero.wa}
            ratingText={hero.ratingText}
            onOpenReviews={onOpenReviews}
            buttonClassName="border-zinc-300 bg-white hover:bg-zinc-50"
            ratingClassName="border-zinc-300 bg-white"
            contactTextColor={colors.contact}
            ratingTextColor={colors.rating}
            waClassName="bg-zinc-900 text-white hover:bg-black"
          />
        </div>

        <div className="relative min-h-40 overflow-hidden rounded-xl border border-zinc-300 bg-white sm:min-h-full">
          {hero.cover ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hero.cover} alt="" className="h-full w-full object-cover" loading="eager" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </>
          ) : (
            <div className="grid h-full min-h-40 place-items-center bg-[repeating-linear-gradient(135deg,#fff,#fff_12px,#f4f4f5_12px,#f4f4f5_24px)] text-xs text-zinc-500">
              لا توجد صورة غلاف
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
