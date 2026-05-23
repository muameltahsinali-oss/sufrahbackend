"use client";

import { HeroBadgeArea, HeroContactRow, HeroCtaButton, HeroLogoChip, HeroTitleBlock } from "../heroPrimitives";
import { useHeroContent } from "../useHeroContent";

export default function DishEditorialHero(props) {
  const { builderEnabled, onOpenReviews, onOpenMenu, tone = "light" } = props;
  const hero = useHeroContent(props);
  const colors = hero.textColors;
  const isDark = tone === "dark" || tone === "neon";
  const overlayMode = String(hero.extras?.heroOverlay || "strong").toLowerCase() === "soft" ? "soft" : "strong";
  const overlayClass =
    overlayMode === "soft"
      ? "bg-gradient-to-t from-black/55 via-black/20 to-transparent"
      : "bg-gradient-to-t from-black/85 via-black/45 to-black/10";
  const shellClass = isDark
    ? "border-white/15 bg-zinc-950"
    : "border-zinc-300 bg-gradient-to-br from-white via-zinc-50 to-zinc-100";
  const logoClass = isDark
    ? "!rounded-[var(--safrah-radius)] border-white/20 bg-black/35 text-zinc-100"
    : "!rounded-[var(--safrah-radius)] border-zinc-300 bg-white/90 text-zinc-700";
  const badgeClass = isDark
    ? "!rounded-[var(--safrah-radius)] border-white/20 bg-black/35"
    : "!rounded-[var(--safrah-radius)] border-zinc-300 bg-white/90";
  const contactBtnClass = isDark
    ? "!rounded-[var(--safrah-radius)] border-white/20 bg-black/35 hover:bg-black/45"
    : "!rounded-[var(--safrah-radius)] border-zinc-300 bg-white/90 hover:bg-zinc-50";
  const ratingClass = isDark
    ? "!rounded-[var(--safrah-radius)] border-white/20 bg-black/40"
    : "!rounded-[var(--safrah-radius)] border-zinc-300 bg-white/90";
  const waClass = isDark ? "bg-zinc-100 text-zinc-900 hover:bg-white" : "bg-zinc-900 text-white hover:bg-black";

  return (
    <section className={`relative min-h-[52vh] overflow-hidden rounded-[var(--safrah-radius)] border p-4 shadow-soft sm:min-h-[44vh] sm:p-6 ${shellClass}`}>
      {hero.cover ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hero.cover}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${hero.motionOff ? "" : "transition duration-700 hover:scale-[1.02]"}`}
            loading="eager"
          />
          <div className={`absolute inset-0 ${overlayClass}`} />
        </>
      ) : (
        <div
          className={`absolute inset-0 ${
            isDark
              ? "bg-[radial-gradient(circle_at_30%_15%,rgba(255,255,255,0.08),rgba(10,10,10,0.95)_55%)]"
              : "bg-[radial-gradient(circle_at_25%_20%,rgba(10,10,10,0.1),rgba(255,255,255,0.94)_55%)]"
          }`}
        />
      )}

      <div className="relative z-[1] flex min-h-[44vh] flex-col justify-end gap-4 sm:min-h-[36vh]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <HeroLogoChip logo={hero.logo} menuName={hero.menuName} className={logoClass} />
            <HeroBadgeArea
              badge={hero.badge}
              location={hero.location}
              badgeClassName={badgeClass}
              locationClassName={badgeClass}
              badgeStyle={{ color: colors.badge }}
              locationStyle={{ color: colors.location }}
              builderEnabled={builderEnabled}
              onCommitBadge={(value) => hero.commitExtra("heroBadge", value)}
              onCommitLocation={(value) => hero.commitExtra("heroLocation", value)}
            />
          </div>

          <HeroTitleBlock
            title={hero.title}
            subtitle={hero.subtitle}
            builderEnabled={builderEnabled}
            titleClassName="font-serif text-[30px] leading-tight tracking-[-0.02em] sm:text-[34px]"
            subtitleClassName="max-w-[42ch] font-serif text-sm leading-relaxed sm:text-base"
            titleStyle={{ color: colors.title }}
            subtitleStyle={{ color: colors.subtitle }}
            onCommitTitle={(value) => hero.commitExtra("heroTitle", String(value || ""))}
            onCommitSubtitle={(value) => hero.commitExtra("heroSubtitle", String(value || ""))}
          />

          <div className="flex flex-wrap items-center gap-2">
            <HeroCtaButton
              label={hero.ctaLabel || "تصفح القائمة"}
              onClick={() => onOpenMenu?.()}
              className="!rounded-[var(--safrah-radius)] bg-[var(--safrah-primary)] text-[11px] uppercase tracking-[0.12em] shadow-sm hover:opacity-95"
              style={{ color: colors.cta }}
            />
          </div>
        </div>

        <div className="max-w-full overflow-x-auto">
          <HeroContactRow
            phone={hero.phone}
            wa={hero.wa}
            ratingText={hero.ratingText}
            onOpenReviews={onOpenReviews}
            buttonClassName={contactBtnClass}
            ratingClassName={ratingClass}
            contactTextColor={colors.contact}
            ratingTextColor={colors.rating}
            waClassName={waClass}
          />
        </div>
      </div>
    </section>
  );
}
