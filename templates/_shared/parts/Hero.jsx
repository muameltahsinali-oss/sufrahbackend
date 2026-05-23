"use client";

import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";
import { HeroBadgeArea } from "../heroes/heroPrimitives";
import { initials } from "../utils/initials";
import { normalizePhone, normalizeWaNumber } from "../utils/hasItemCustomization";

/**
 * Generic hero with three layout variants:
 *  - "cover": photo backdrop, large overlay title (default)
 *  - "split": logo+title left, badge/cta right (used by editorial / luxury feels)
 *  - "banner": flat colored banner with centered title
 *
 * Tone:
 *  - "light": white bg, dark text
 *  - "dark":  dark bg, light text
 *  - "neon":  glassy + accent glow (futuristic)
 */
export default function Hero({
  menu,
  settings,
  variant = "cover",
  tone = "light",
  title,
  subtitle,
  badge,
  location,
  builder,
  builderEnabled,
  onCommitTitle,
  onCommitSubtitle,
  onCommitBadge,
  onCommitLocation,
}) {
  const cover = String(settings?.cover || "");
  const logo = String(settings?.logo || "");
  const heroTitle = title || String(menu?.name || "القائمة");
  const heroSubtitle = subtitle || "";

  const isDark = tone === "dark" || tone === "neon";
  const baseBg = isDark ? "bg-zinc-950" : "bg-white";
  const textPrimary = isDark ? "text-white" : "text-zinc-900";
  const textMuted = isDark ? "text-white/70" : "text-zinc-600";
  const borderTone = isDark ? "border-white/10" : "border-zinc-200/70";

  if (variant === "banner") {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[var(--safrah-radius)] border shadow-soft",
          borderTone,
          baseBg,
        )}
      >
        <div
          className="absolute inset-0 opacity-90"
          style={{
            background:
              "linear-gradient(135deg, var(--safrah-primary) 0%, var(--safrah-accent, var(--safrah-primary)) 100%)",
          }}
          aria-hidden
        />
        <div className="relative flex flex-col items-center justify-center px-6 py-10 text-center sm:py-14">
          <HeroBadgeArea
            badge={badge}
            location={location}
            badgeClassName="rounded-full bg-white/15 text-xs font-semibold text-white backdrop-blur"
            locationClassName="rounded-full bg-white/15 text-xs font-medium text-white/90 backdrop-blur"
            builderEnabled={builderEnabled}
            onCommitBadge={onCommitBadge}
            onCommitLocation={onCommitLocation}
          />
          <EditableText
            enabled={builderEnabled}
            value={heroTitle}
            className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            as="h1"
            onCommit={onCommitTitle}
          />
          {heroSubtitle ? (
            <EditableText
              enabled={builderEnabled}
              value={heroSubtitle}
              className="mt-2 max-w-2xl text-sm text-white/80"
              as="p"
              onCommit={onCommitSubtitle}
            />
          ) : null}
        </div>
      </div>
    );
  }

  if (variant === "split") {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[var(--safrah-radius)] border shadow-soft",
          borderTone,
          baseBg,
        )}
      >
        <div className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-2">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className={cn("h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border", isDark ? "border-white/15 bg-white/5" : "border-zinc-200 bg-zinc-50")}>
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className={cn("grid h-full w-full place-items-center text-base font-semibold", isDark ? "text-white/80" : "text-zinc-600")}>
                    {initials(menu?.name)}
                  </div>
                )}
              </div>
              <HeroBadgeArea
                badge={badge}
                location={location}
                badgeClassName={cn(
                  "gap-2 rounded-full px-3 py-1 text-xs font-semibold",
                  isDark ? "border border-white/15 bg-white/5 text-white/85" : "border border-zinc-200 bg-zinc-50 text-zinc-700",
                )}
                locationClassName={cn(
                  "rounded-full px-3 py-1 text-xs font-medium",
                  isDark ? "border border-white/15 bg-white/5 text-white/75" : "border border-zinc-200 bg-zinc-50 text-zinc-600",
                )}
                builderEnabled={builderEnabled}
                onCommitBadge={onCommitBadge}
                onCommitLocation={onCommitLocation}
              />
            </div>
            <EditableText
              enabled={builderEnabled}
              value={heroTitle}
              className={cn("mt-4 text-3xl font-semibold tracking-tight sm:text-4xl", textPrimary)}
              as="h1"
              onCommit={onCommitTitle}
            />
            {heroSubtitle ? (
              <EditableText
                enabled={builderEnabled}
                value={heroSubtitle}
                className={cn("mt-2 text-sm leading-relaxed", textMuted)}
                as="p"
                onCommit={onCommitSubtitle}
              />
            ) : null}
            <div className={cn("mt-3 flex flex-wrap gap-2 text-xs", textMuted)}>
              {menu?.phone ? (
                <a href={`tel:${normalizePhone(menu.phone)}`} className={cn("rounded-full border px-3 py-1 transition", isDark ? "border-white/15 hover:bg-white/5" : "border-zinc-200 hover:bg-zinc-50")}>
                  {menu.phone}
                </a>
              ) : null}
              {menu?.whatsapp ? (
                <a
                  href={`https://wa.me/${normalizeWaNumber(menu.whatsapp)}`}
                  target="_blank"
                  rel="noreferrer"
                  className={cn("rounded-full border px-3 py-1 transition", isDark ? "border-white/15 hover:bg-white/5" : "border-zinc-200 hover:bg-zinc-50")}
                >
                  {menu.whatsapp}
                </a>
              ) : null}
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[calc(var(--safrah-radius)-2px)] border bg-zinc-50">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" className="h-full w-full object-cover" />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background:
                    "linear-gradient(135deg, var(--safrah-primary) 0%, var(--safrah-accent, var(--safrah-primary)) 100%)",
                }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden rounded-[var(--safrah-radius)] border shadow-soft", borderTone, baseBg)}>
      <div className="relative h-56 sm:h-64 md:h-72">
        {cover ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/0" />
          </>
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                "linear-gradient(135deg, var(--safrah-primary) 0%, var(--safrah-accent, var(--safrah-primary)) 100%)",
            }}
          />
        )}

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <div className="flex items-end justify-between gap-3">
            <div className="flex min-w-0 items-end gap-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[var(--safrah-radius)] border border-white/25 bg-white/90 shadow-card backdrop-blur">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-sm font-semibold text-zinc-700">
                    {initials(menu?.name)}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <HeroBadgeArea
                  badge={badge}
                  location={location}
                  badgeClassName="rounded-full bg-white/15 text-[11px] font-semibold text-white backdrop-blur"
                  locationClassName="rounded-full bg-white/15 text-[11px] font-medium text-white/85 backdrop-blur"
                  builderEnabled={builderEnabled}
                  onCommitBadge={onCommitBadge}
                  onCommitLocation={onCommitLocation}
                />
                <EditableText
                  enabled={builderEnabled}
                  value={heroTitle}
                  className="mt-1 truncate text-2xl font-semibold tracking-tight text-white sm:text-[28px]"
                  as="h1"
                  onCommit={onCommitTitle}
                />
                {heroSubtitle ? (
                  <EditableText
                    enabled={builderEnabled}
                    value={heroSubtitle}
                    className="mt-1 max-w-xl text-xs text-white/80 sm:text-sm"
                    as="p"
                    onCommit={onCommitSubtitle}
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
