"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";
import { menuApi } from "../../../features/menu/menu.api";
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
        shell: "bg-gradient-to-br from-white via-amber-50 to-rose-50",
        glow: "from-rose-100/70 via-amber-100/50 to-transparent",
        badge: "Quick vibe",
      };
    }
    if (id === "clay-reveal") {
      return {
        shell: "bg-gradient-to-br from-white via-violet-50 to-emerald-50",
        glow: "from-violet-100/70 via-emerald-100/50 to-transparent",
        badge: "Reveal mood",
      };
    }
    if (id === "dish-editorial") {
      return {
        shell: "bg-gradient-to-br from-white via-zinc-50 to-stone-100",
        glow: "from-zinc-200/40 via-white to-transparent",
        badge: "Editorial",
      };
    }
    if (id === "bakery") {
      return {
        shell: "bg-gradient-to-br from-white via-amber-50 to-orange-100",
        glow: "from-amber-100/70 via-orange-100/60 to-transparent",
        badge: "Fresh baked",
      };
    }
    if (id === "luxury-elite") {
      return {
        shell: "bg-gradient-to-br from-zinc-950 via-zinc-900 to-black",
        glow: "from-amber-200/20 via-amber-100/10 to-transparent",
        badge: "Elite selection",
      };
    }
    return {
      shell: "bg-white",
      glow: "from-zinc-100/50 to-transparent",
      badge: "",
    };
  }, [templateId]);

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
        "rounded-[var(--safrah-radius)] border p-4 shadow-soft sm:p-5",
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
              "grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border text-sm font-semibold",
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
            {flavor.badge ? (
              <div className={cn("mb-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold", isDark ? "border-white/20 bg-white/10 text-white/80" : "border-zinc-300 bg-white/70 text-zinc-700")}>
                {flavor.badge}
              </div>
            ) : null}
            <h1 className="truncate text-2xl font-semibold">{name || "Menu"}</h1>
            {subtitle || builderEnabled ? (
              <EditableText
                enabled={builderEnabled}
                value={subtitle}
                className={cn("mt-1 text-sm", isDark ? "text-white/70" : "text-zinc-600")}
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
          className={cn(
            "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold",
            isDark ? "border-white/20 bg-white/10 text-white" : "border-zinc-200 bg-zinc-50 text-zinc-700",
          )}
        >
          ★ {ratingText}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {phone ? (
          <a
            href={`tel:${phone}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold",
              isDark ? "border-white/20 hover:bg-white/10" : "border-zinc-200 hover:bg-zinc-100",
            )}
          >
            {phone}
          </a>
        ) : null}
        {wa ? (
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
          >
            WhatsApp
          </a>
        ) : null}
      </div>
    </section>
  );
}
