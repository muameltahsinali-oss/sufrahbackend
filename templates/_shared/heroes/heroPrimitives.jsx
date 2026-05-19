"use client";

import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";
import { initials } from "../utils/initials";

export function HeroCoverBackdrop({ cover, className = "", overlayClassName = "" }) {
  if (!cover) return null;
  return (
    <div className={cn("absolute inset-0", className)} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cover} alt="" className="h-full w-full object-cover" loading="eager" fetchPriority="high" />
      {overlayClassName ? <div className={cn("absolute inset-0", overlayClassName)} /> : null}
    </div>
  );
}

export function HeroLogoChip({ logo, menuName, className = "" }) {
  return (
    <div className={cn("grid h-14 w-14 shrink-0 place-items-center overflow-hidden border text-sm font-semibold", className)}>
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="h-full w-full object-cover" />
      ) : (
        initials(menuName || "مطعم")
      )}
    </div>
  );
}

export function HeroBadge({ badge, className = "", style }) {
  if (!badge) return null;
  return (
    <div className={cn("inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold", className)} style={style}>
      {badge}
    </div>
  );
}

export function HeroTitleBlock({
  title,
  subtitle,
  builderEnabled = false,
  titleClassName = "",
  subtitleClassName = "",
  titleStyle,
  subtitleStyle,
  onCommitTitle,
  onCommitSubtitle,
}) {
  return (
    <div className="min-w-0">
      <EditableText
        enabled={builderEnabled}
        value={title}
        className={cn("truncate font-semibold", titleClassName)}
        style={titleStyle}
        as="h1"
        onCommit={onCommitTitle}
      />
      {subtitle || builderEnabled ? (
        <EditableText
          enabled={builderEnabled}
          value={subtitle}
          className={cn("mt-1 text-sm", subtitleClassName)}
          style={subtitleStyle}
          as="p"
          onCommit={onCommitSubtitle}
        />
      ) : null}
    </div>
  );
}

export function HeroContactRow({
  phone,
  wa,
  ratingText,
  onOpenReviews,
  className = "",
  buttonClassName = "",
  waClassName = "",
  ratingClassName = "",
  contactTextColor,
  ratingTextColor,
}) {
  return (
    <div className={cn("mt-3 flex flex-wrap items-center gap-2", className)}>
      <button
        type="button"
        onClick={onOpenReviews}
        className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", ratingClassName)}
        style={ratingTextColor ? { color: ratingTextColor } : undefined}
      >
        ★ {ratingText}
      </button>
      {phone ? (
        <a
          href={`tel:${phone}`}
          className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", buttonClassName)}
          style={contactTextColor ? { color: contactTextColor } : undefined}
        >
          {phone}
        </a>
      ) : null}
      {wa ? (
        <a
          href={`https://wa.me/${wa}`}
          target="_blank"
          rel="noreferrer"
          className={cn("rounded-full px-3 py-1.5 text-xs font-semibold", waClassName)}
        >
          واتساب
        </a>
      ) : null}
    </div>
  );
}

export function HeroCtaButton({ label, onClick, className = "", style }) {
  if (!label) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("rounded-full px-4 py-2 text-xs font-semibold transition", className)}
      style={style}
    >
      {label}
    </button>
  );
}
