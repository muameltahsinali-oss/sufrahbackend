"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";
import { menuApi } from "../../../features/menu/menu.api";
import { HeroBadgeArea } from "../heroes/heroPrimitives";
import { initials } from "../utils/initials";

function normalizePhone(value) {
  return String(value ?? "").trim();
}

function normalizeWa(value) {
  return normalizePhone(value).replace(/[^\d]/g, "");
}

export default function MenuHero({
  menu,
  settings,
  builder,
  builderEnabled = false,
  tone = "light",
  templateId = "",
  slogan,
  onOpenReviews,
}) {
  const isDark = tone === "dark" || tone === "neon";
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const logo = String(settings?.logo || "");
  const name = String(menu?.name || "");
  const subtitle = String(slogan ?? extras.heroSubtitle ?? extras.heroQuote ?? "");
  const phone = normalizePhone(menu?.phone);
  const wa = normalizeWa(menu?.whatsapp || menu?.phone);
  const [rating, setRating] = useState({ avg: 0, total: 0 });
  const flavor = useMemo(() => {
    const id = String(templateId || "").toLowerCase();
    if (id === "fast-food-modern") {
      return {
        shell: "bg-gradient-to-br from-white via-amber-50 to-rose-100",
        glow: "from-rose-200/65 via-amber-200/50 to-transparent",
        badge: "وجبات سريعة",
        badgeTone: "border-rose-200 bg-white/80 text-rose-700",
        title: "text-[27px] tracking-tight",
        subtitle: "text-zinc-600",
        rating: "border-rose-200 bg-white/85 text-rose-700",
        contact: "border-rose-200 bg-white/70 text-zinc-700 hover:bg-white",
        logo: "rounded-2xl",
        wa: "bg-emerald-500 text-white hover:opacity-95",
      };
    }
    if (id === "clay-reveal") {
      return {
        shell: "bg-gradient-to-br from-violet-50 via-white to-emerald-50",
        glow: "from-violet-200/60 via-cyan-100/45 to-transparent",
        badge: "تجربة تفاعلية",
        badgeTone: "border-violet-200 bg-white/80 text-violet-700",
        title: "text-[26px] tracking-tight",
        subtitle: "text-zinc-600",
        rating: "border-violet-200 bg-white/80 text-violet-700",
        contact: "border-violet-200 bg-white/70 text-zinc-700 hover:bg-white",
        logo: "rounded-[20px]",
        wa: "bg-emerald-500 text-white hover:opacity-95",
      };
    }
    if (id === "dish-editorial") {
      return {
        shell: "bg-gradient-to-br from-white via-zinc-50 to-zinc-100",
        glow: "from-zinc-300/35 via-white to-transparent",
        badge: "أبيض وأسود",
        badgeTone: "border-zinc-300 bg-white text-zinc-700",
        title: "text-[30px] font-serif tracking-[-0.01em]",
        subtitle: "font-serif text-zinc-600",
        rating: "border-zinc-300 bg-white text-zinc-700",
        contact: "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50",
        logo: "rounded-md",
        wa: "bg-zinc-900 text-white hover:bg-black",
      };
    }
    if (id === "bakery") {
      return {
        shell: "bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100",
        glow: "from-amber-200/65 via-orange-200/45 to-transparent",
        badge: "مخبوزات طازجة",
        badgeTone: "border-amber-300 bg-white/80 text-amber-700",
        title: "text-[27px] tracking-tight",
        subtitle: "text-amber-900/75",
        rating: "border-amber-300 bg-white/80 text-amber-800",
        contact: "border-amber-300 bg-white/70 text-amber-900 hover:bg-white",
        logo: "rounded-2xl",
        wa: "bg-emerald-500 text-white hover:opacity-95",
      };
    }
    if (id === "luxury-elite") {
      return {
        shell: "bg-gradient-to-br from-zinc-950 via-zinc-900 to-black",
        glow: "from-amber-300/20 via-amber-200/10 to-transparent",
        badge: "مطعم فاخر",
        badgeTone: "border-amber-300/30 bg-amber-200/10 text-amber-200",
        title: "text-[27px] tracking-tight text-amber-50",
        subtitle: "text-amber-100/70",
        rating: "border-amber-300/35 bg-amber-200/10 text-amber-100",
        contact: "border-amber-300/35 bg-white/5 text-amber-100 hover:bg-white/10",
        logo: "rounded-xl",
        wa: "bg-amber-300 text-zinc-950 hover:bg-amber-200",
      };
    }
    return {
      shell: "bg-white",
      glow: "from-zinc-100/50 to-transparent",
      badge: "",
      badgeTone: isDark ? "border-white/20 bg-white/10 text-white/80" : "border-zinc-300 bg-white/70 text-zinc-700",
      title: "text-2xl",
      subtitle: isDark ? "text-white/70" : "text-zinc-600",
      rating: isDark ? "border-white/20 bg-white/10 text-white" : "border-zinc-200 bg-zinc-50 text-zinc-700",
      contact: isDark ? "border-white/20 hover:bg-white/10" : "border-zinc-200 hover:bg-zinc-100",
      logo: "rounded-xl",
      wa: "bg-emerald-500 text-white hover:opacity-95",
    };
  }, [templateId, isDark]);

  const heroBadge = String(extras.heroBadge || flavor.badge || "").trim();
  const heroLocation = String(extras.heroLocation || "").trim();

  function commitExtra(path, value) {
    if (!builderEnabled || !path) return;
    builder?.updateSettings?.({ extras: { ...extras, [path]: value } });
  }

  useEffect(() => {
    let cancelled = false;
    if (!menu?.id) return undefined;
    menuApi
      .getMenuRatingsSummary(menu.id)
      .then((res) => {
        if (cancelled) return;
        const payload = res?.data ?? res ?? {};
        const avg = Number(payload.restaurant_avg ?? payload.restaurantAvg ?? payload.avg ?? 0);
        const total = Number(payload.total ?? payload.count ?? 0);
        setRating({ avg: Number.isFinite(avg) ? avg : 0, total: Number.isFinite(total) ? total : 0 });
      })
      .catch(() => {
        if (!cancelled) setRating({ avg: 0, total: 0 });
      });
    return () => {
      cancelled = true;
    };
  }, [menu?.id]);

  const ratingText = useMemo(() => `${rating.avg.toFixed(1)} (${rating.total})`, [rating.avg, rating.total]);

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[var(--safrah-radius)] border p-4 shadow-soft sm:p-5",
        isDark ? "border-white/10 text-white" : "border-zinc-200 text-zinc-900",
        flavor.shell,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-20 rounded-t-[var(--safrah-radius)] bg-gradient-to-r",
          flavor.glow,
        )}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={cn(
              "grid h-14 w-14 shrink-0 place-items-center overflow-hidden border text-sm font-semibold",
              flavor.logo,
              isDark ? "border-white/15 bg-white/5 text-white/80" : "border-zinc-200 bg-zinc-100 text-zinc-600",
            )}
          >
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-full w-full object-cover" />
            ) : (
              initials(name)
            )}
          </div>
          <div className="min-w-0">
            <HeroBadgeArea
              badge={heroBadge}
              location={heroLocation}
              className="mb-1"
              badgeClassName={cn("text-[10px]", flavor.badgeTone)}
              locationClassName={cn("text-[10px]", flavor.badgeTone)}
              builderEnabled={builderEnabled}
              onCommitBadge={(value) => commitExtra("heroBadge", value)}
              onCommitLocation={(value) => commitExtra("heroLocation", value)}
            />
            <h1 className={cn("truncate font-semibold", flavor.title)}>{name || "القائمة"}</h1>
            {subtitle || builderEnabled ? (
              <EditableText
                enabled={builderEnabled}
                value={subtitle}
                className={cn("mt-1 text-sm", flavor.subtitle)}
                onCommit={(value) => {
                  if (!builderEnabled) return;
                  const baseExtras =
                    settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
                  builder?.updateSettings?.({ extras: { ...baseExtras, heroSubtitle: String(value || "") } });
                }}
              />
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenReviews}
          className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold", flavor.rating)}
        >
          ★ {ratingText}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {phone ? (
          <a
            href={`tel:${phone}`}
            className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", flavor.contact)}
          >
            {phone}
          </a>
        ) : null}
        {wa ? (
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noreferrer"
            className={cn("rounded-full px-3 py-1.5 text-xs font-semibold", flavor.wa)}
          >
            واتساب
          </a>
        ) : null}
      </div>
    </section>
  );
}
