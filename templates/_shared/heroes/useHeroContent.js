"use client";

import { useEffect, useMemo, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { normalizePhone, normalizeWaNumber } from "../utils/hasItemCustomization";
import { resolveHeroTextColors } from "./heroTextColors";

export function useHeroContent({ menu, settings, builder, builderEnabled = false, templateId = "", tone = "light" }) {
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const logo = String(settings?.logo || "").trim();
  const cover = String(settings?.cover || "").trim();
  const menuName = String(menu?.name || "").trim();
  const isDark = tone === "dark" || tone === "neon";
  const [reducedMotion, setReducedMotion] = useState(false);
  const [rating, setRating] = useState({ avg: 0, total: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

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

  function commitExtra(path, value) {
    if (!builderEnabled || !path) return;
    const next = { ...extras };
    next[path] = value;
    builder?.updateSettings?.({ extras: next });
  }

  const title = String(extras.heroTitle || menuName || "القائمة");
  const subtitle = String(extras.heroSubtitle || extras.heroQuote || "");
  const ctaLabel = String(extras.heroCtaLabel || "");
  const ctaHref = String(extras.heroCtaHref || "");
  const phone = normalizePhone(menu?.phone);
  const wa = normalizeWaNumber(menu?.whatsapp || menu?.phone);
  const motionOff = reducedMotion || settings?.motion === "off";

  const defaultBadgeByTemplate = useMemo(() => {
    const id = String(templateId || "").toLowerCase();
    if (id === "universal") return "";
    if (id === "pizza-italian") return "تراتوريا";
    if (id === "fast-food-modern") return "وجبات سريعة";
    if (id === "clay-reveal") return "تجربة تفاعلية";
    if (id === "dish-editorial") return "اختيار الشيف";
    if (id === "bakery") return "مخبز";
    if (id === "luxury-elite") return "مطعم فاخر";
    return "";
  }, [templateId]);

  const badge = String(extras.heroBadge || defaultBadgeByTemplate);
  const location = String(extras.heroLocation || "").trim();
  const ratingText = `${rating.avg.toFixed(1)} (${rating.total})`;
  const textColors = resolveHeroTextColors(templateId, extras);

  return {
    extras,
    logo,
    cover,
    menuName,
    isDark,
    title,
    subtitle,
    badge,
    location,
    ctaLabel,
    ctaHref,
    phone,
    wa,
    ratingText,
    motionOff,
    textColors,
    commitExtra,
  };
}
