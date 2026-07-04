"use client";

import { resolveAssetUrl } from "../../../lib/api/assetUrl";
import { resolveSmartBanner } from "../../../lib/menu/smartBanner";
import Banner from "./Banner";
import { cn } from "../../../components/ui/cn";

/**
 * Unified smart banner for app templates and builder sections.
 *
 * @param {object} props
 * @param {"marketplace"|"bistro"|"section"} [props.variant]
 * @param {object} [props.settings]
 * @param {object} [props.sectionProps]
 * @param {object[]} [props.flatItems]
 * @param {string} [props.locale]
 * @param {string} [props.primaryColor]
 * @param {string} [props.secondaryColor]
 * @param {Function} [props.onNavigate]
 * @param {object} [props.builder]
 * @param {boolean} [props.builderEnabled]
 * @param {string} [props.sectionId]
 * @param {string} [props.tone]
 */
export default function SmartBanner({
  variant = "section",
  settings,
  sectionProps,
  flatItems = [],
  locale = "ar",
  primaryColor = "#EF4444",
  secondaryColor,
  onNavigate,
  builder,
  builderEnabled = false,
  sectionId,
  tone = "light",
}) {
  const resolved = resolveSmartBanner({ settings, sectionProps, flatItems, locale });
  if (!resolved.visible) return null;

  const secondary = secondaryColor || primaryColor;

  function handleCtaClick(e) {
    const href = resolved.ctaHref || "#";
    if (onNavigate && href.startsWith("#")) {
      e.preventDefault();
      const target = href.slice(1);
      if (target.startsWith("product:")) {
        onNavigate(`product:${target.replace(/^product:/, "")}`);
      } else if (target === "offers") {
        onNavigate("offers");
      } else {
        onNavigate(target);
      }
    }
  }

  if (variant === "section") {
    return (
      <Banner
        props={{
          title: resolved.title,
          subtitle: resolved.subtitle || resolved.badge,
          ctaLabel: resolved.ctaLabel,
          ctaHref: resolved.ctaHref,
        }}
        sectionId={sectionId}
        builder={builder}
        builderEnabled={builderEnabled}
        tone={tone}
        variant="gradient"
        defaultTitle={locale !== "en" ? "عرض خاص" : "Special offer"}
      />
    );
  }

  if (variant === "marketplace") {
    return (
      <div
        className="relative rounded-[28px] p-6 text-white overflow-hidden shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondary})` }}
        onClick={handleCtaClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleCtaClick(e);
        }}
      >
        <div className="relative z-10 w-2/3">
          {resolved.badge ? (
            <span className="inline-block bg-white/20 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider text-white mb-3 shadow-sm">
              {resolved.badge}
            </span>
          ) : null}
          <h3 className="text-2xl font-black leading-tight mb-4 drop-shadow-sm whitespace-pre-line">
            {resolved.title}
          </h3>
          {resolved.ctaLabel ? (
            resolved.ctaHref ? (
              <a
                href={resolved.ctaHref}
                onClick={handleCtaClick}
                className="inline-block bg-black text-white text-xs font-extrabold px-5 py-2.5 rounded-full shadow-lg"
              >
                {resolved.ctaLabel}
              </a>
            ) : (
              <span className="inline-block bg-black text-white text-xs font-extrabold px-5 py-2.5 rounded-full shadow-lg">
                {resolved.ctaLabel}
              </span>
            )
          ) : null}
        </div>
        <div className="absolute left-0 top-1/2 -translate-y-1/2 text-8xl opacity-90 -rotate-12 drop-shadow-2xl -translate-x-4 pointer-events-none">
          {resolved.emoji || "🍔"}
        </div>
      </div>
    );
  }

  if (variant === "bistro") {
    const imageSrc = resolved.imageUrl ? resolveAssetUrl(resolved.imageUrl) : null;
    return (
      <div
        className={cn(
          "rounded-[28px] p-6 text-white mb-6 relative overflow-hidden flex items-center shadow-lg",
        )}
        style={{
          backgroundColor: primaryColor,
          boxShadow: `0 10px 25px -10px ${primaryColor}`,
        }}
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-1/2 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><circle cx=%2220%22 cy=%2250%22 r=%2240%22 fill=%22none%22 stroke=%22white%22 stroke-width=%221%22/></svg>')",
            backgroundSize: "cover",
          }}
        />
        <div className="relative z-10 w-2/3">
          {resolved.badge ? (
            <p className="text-xs font-medium text-white/80 mb-1">{resolved.badge}</p>
          ) : null}
          <h3 className="text-2xl font-black mb-3 whitespace-pre-line">{resolved.title}</h3>
          {resolved.ctaLabel ? (
            <a
              href={resolved.ctaHref || "#"}
              onClick={handleCtaClick}
              className="inline-block bg-white rounded-full px-4 py-2 text-xs font-bold shadow-sm"
              style={{ color: primaryColor }}
            >
              {resolved.ctaLabel}
            </a>
          ) : null}
        </div>
        {imageSrc ? (
          <img
            src={imageSrc}
            alt=""
            className="absolute -left-8 top-1/2 -translate-y-1/2 w-40 h-40 object-cover rounded-full border-4 border-white shadow-lg pointer-events-none"
          />
        ) : null}
      </div>
    );
  }

  if (variant === "pizza") {
    return (
      <div
        className="relative mb-6 overflow-hidden rounded-[28px] p-5 text-white shadow-md active:scale-[0.98] transition-transform"
        style={{
          backgroundColor: primaryColor,
          boxShadow: `0 10px 25px -12px ${primaryColor}`,
        }}
        onClick={handleCtaClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleCtaClick(e);
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22><path d=%22M30 0L60 30L30 60L0 30Z%22 fill=%22none%22 stroke=%22white%22 stroke-width=%220.5%22/></svg>')",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative z-10">
          {resolved.badge ? (
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">{resolved.badge}</p>
          ) : null}
          <h3 className="font-serif text-xl font-semibold leading-snug whitespace-pre-line">{resolved.title}</h3>
          {resolved.ctaLabel ? (
            <a
              href={resolved.ctaHref || "#"}
              onClick={handleCtaClick}
              className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold shadow-sm"
              style={{ color: primaryColor }}
            >
              {resolved.ctaLabel}
            </a>
          ) : null}
        </div>
        <div className="pointer-events-none absolute -bottom-2 end-4 text-5xl opacity-90">{resolved.emoji || "🍕"}</div>
      </div>
    );
  }

  return null;
}
