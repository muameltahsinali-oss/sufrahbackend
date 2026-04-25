"use client";

import { useMemo, useState } from "react";
import { cn } from "../ui/cn";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";

const STAR_VALUES = [1, 2, 3, 4, 5];

function skinByVariant(variant) {
  const v = String(variant || "modern");
  if (v === "street-food" || v === "streetfood") {
    return {
      shell: "border border-white/15 bg-zinc-900 text-white shadow-[0_20px_60px_-35px_rgba(0,0,0,0.9)]",
      hint: "text-white/70",
      input: "border-white/15 bg-white/5 text-white placeholder:text-white/45",
    };
  }
  if (v === "luxury") {
    return {
      shell: "border border-white/10 bg-zinc-950 text-white",
      hint: "text-white/65",
      input: "border-white/10 bg-white/5 text-white placeholder:text-white/45",
    };
  }
  if (v === "coffee" || v === "coffee-premium") {
    return {
      shell: "border border-[#B8936C]/30 bg-[#2B1F18] text-[#F7EADB]",
      hint: "text-[#E2C8AC]",
      input: "border-[#A98258]/35 bg-[#201610] text-[#F7EADB] placeholder:text-[#E2C8AC]/70",
    };
  }
  if (v === "space" || v === "futuristic" || v === "space-experience") {
    return {
      shell: "border border-cyan-400/20 bg-[#030712]/70 text-white backdrop-blur-xl",
      hint: "text-cyan-100/75",
      input: "border-cyan-400/25 bg-white/[0.04] text-white placeholder:text-cyan-100/45",
    };
  }
  return {
    shell: "border border-zinc-200/80 bg-white text-zinc-900",
    hint: "text-zinc-600",
    input: "border-zinc-200 bg-white text-zinc-900 placeholder:text-zinc-400",
  };
}

function StarRow({ value, onPick }) {
  return (
    <div className="flex items-center gap-1.5">
      {STAR_VALUES.map((n) => {
        const active = value >= n;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onPick(n)}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-lg text-lg transition",
              active ? "bg-amber-400/20 text-amber-400" : "bg-white/5 text-zinc-400 hover:text-amber-300",
            )}
            aria-label={`star-${n}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}

export default function TemplateRatingCard({ menuId, variant }) {
  const { t } = useI18n();
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [serviceRating, setServiceRating] = useState(0);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const skin = useMemo(() => skinByVariant(variant), [variant]);

  async function submitRating() {
    setError("");
    if (!menuId) return;
    if (restaurantRating < 1 || serviceRating < 1) {
      setError(t("rating.needStars"));
      return;
    }
    setSending(true);
    try {
      await menuApi.submitPublicRating({
        menu_id: Number(menuId),
        restaurant_rating: restaurantRating,
        service_rating: serviceRating,
        comment: comment.trim() || undefined,
        source: String(variant || "template"),
      });
      setDone(true);
      setComment("");
    } catch (e) {
      setError(e?.message || t("rating.submitFail"));
    } finally {
      setSending(false);
    }
  }

  return (
    <section className={cn("mx-auto mt-10 max-w-3xl rounded-2xl p-4 sm:p-5", skin.shell)}>
      <div className="space-y-1">
        <h3 className="text-base font-semibold">{t("rating.title")}</h3>
        <p className={cn("text-sm", skin.hint)}>{t("rating.subtitle")}</p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-current/10 p-3">
          <div className={cn("mb-2 text-xs font-semibold uppercase", skin.hint)}>{t("rating.restaurant")}</div>
          <StarRow value={restaurantRating} onPick={setRestaurantRating} />
        </div>
        <div className="rounded-xl border border-current/10 p-3">
          <div className={cn("mb-2 text-xs font-semibold uppercase", skin.hint)}>{t("rating.service")}</div>
          <StarRow value={serviceRating} onPick={setServiceRating} />
        </div>
      </div>

      <div className="mt-3">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t("rating.commentPlaceholder")}
          maxLength={1000}
          className={cn(
            "min-h-[88px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-900/15",
            skin.input,
          )}
        />
      </div>

      {error ? <div className="mt-2 text-sm text-red-500">{error}</div> : null}
      {done ? <div className="mt-2 text-sm text-emerald-500">{t("rating.thanks")}</div> : null}

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={submitRating}
          disabled={sending || !menuId}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-40"
        >
          {sending ? t("rating.sending") : t("rating.submit")}
        </button>
      </div>
    </section>
  );
}

