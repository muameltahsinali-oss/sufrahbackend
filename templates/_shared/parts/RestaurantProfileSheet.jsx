"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { cn } from "../../../components/ui/cn";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import TemplateRatingCard from "../../../components/menu/TemplateRatingCard";

function StarsStatic({ value, size = "md" }) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  const cls = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base";
  return (
    <span className={cn("inline-flex items-center gap-0.5", cls)} aria-label={`${v} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={cn("leading-none", v >= n ? "text-amber-500" : "text-zinc-300")}>
          ★
        </span>
      ))}
    </span>
  );
}

function formatRatingNumber(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return "0.0";
  return num.toFixed(1);
}

function normalizeWaPhone(s) {
  return String(s ?? "").replace(/[^\d]/g, "");
}

/**
 * RestaurantProfileSheet — shared bottom-sheet style modal that shows
 * restaurant info (name, contact, optional address/hours/social) plus
 * live ratings summary, recent reviews, and a form to leave a rating.
 *
 * Props:
 * - open: boolean
 * - onClose: () => void
 * - menu: TemplateProps.menu
 * - settings: TemplateProps.settings
 * - templateId?: string (used to skin the embedded rating form)
 */
export default function RestaurantProfileSheet({ open, onClose, menu, settings, templateId, mode = "all" }) {
  const { t } = useI18n();
  const [summary, setSummary] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const phone = String(menu?.phone || "").trim();
  const waNumber = normalizeWaPhone(menu?.whatsapp || menu?.phone || "");
  const address = String(extras.address || "").trim();
  const hours = String(extras.hours || "").trim();
  const social = (extras.social && typeof extras.social === "object" ? extras.social : {});

  const aboutTitle = useMemo(
    () => t("profile.title", { name: menu?.name || "" }) || menu?.name || "",
    [menu?.name, t],
  );

  const modeValue = String(mode || "all").toLowerCase();
  const showAbout = modeValue === "all" || modeValue === "about";
  const showReviews = modeValue === "all" || modeValue === "reviews";

  useEffect(() => {
    let cancelled = false;
    if (!open || !menu?.id || !showReviews) {
      return undefined;
    }
    queueMicrotask(() => {
      setLoading(true);
      setError("");
    });
    Promise.all([
      menuApi.getMenuRatingsSummary(menu.id).catch(() => null),
      menuApi.getMenuRatings(menu.id, { per_page: 10 }).catch(() => null),
    ])
      .then(([summaryRes, listRes]) => {
        if (cancelled) return;
        const sum = summaryRes?.data ?? summaryRes ?? null;
        setSummary(sum && typeof sum === "object" ? sum : null);
        const rows =
          listRes?.data?.data ??
          listRes?.data ??
          listRes?.rows ??
          (Array.isArray(listRes) ? listRes : []);
        setReviews(Array.isArray(rows) ? rows : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || t("profile.loadError"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, menu?.id, t, showReviews]);

  if (!open) return null;

  const restaurantAvg = summary
    ? Number(summary.restaurant_avg ?? summary.restaurantAvg ?? summary.avg ?? 0)
    : 0;
  const serviceAvg = summary ? Number(summary.service_avg ?? summary.serviceAvg ?? 0) : 0;
  const total = summary ? Number(summary.total ?? summary.count ?? 0) : 0;

  return (
    <Modal open={open} onClose={onClose} title={aboutTitle} description={t("profile.subtitle")}>
      <div className="space-y-5">
        {showAbout ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-start gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-zinc-100">
              {settings?.logo ? (
                <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-base font-bold text-zinc-500">
                  {String(menu?.name || "S").slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-base font-semibold text-zinc-900">{menu?.name}</div>
              {hours ? (
                <div className="mt-0.5 text-xs text-zinc-500">
                  <span className="font-medium text-zinc-700">{t("profile.hours")}:</span> {hours}
                </div>
              ) : null}
              {address ? (
                <div className="mt-0.5 text-xs text-zinc-500">
                  <span className="font-medium text-zinc-700">{t("profile.address")}:</span> {address}
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {phone ? (
              <a
                href={`tel:${phone}`}
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
              >
                {t("profile.callNow")}
              </a>
            ) : null}
            {waNumber ? (
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-full bg-emerald-500 px-4 text-xs font-semibold text-white transition hover:opacity-95"
              >
                {t("profile.whatsapp")}
              </a>
            ) : null}
            {settings?.googleMapLink ? (
              <a
                href={settings.googleMapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 gap-1.5"
              >
                <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-red-500">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {t("profile.googleMaps") || "خرائط Google"}
              </a>
            ) : null}
            {social?.instagram ? (
              <a
                href={String(social.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
              >
                Instagram
              </a>
            ) : null}
            {social?.facebook ? (
              <a
                href={String(social.facebook)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
              >
                Facebook
              </a>
            ) : null}
          </div>
          </section>
        ) : null}

        {showReviews ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {t("profile.ratingsTitle")}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="text-3xl font-bold leading-none text-zinc-900">
                  {formatRatingNumber(restaurantAvg)}
                </div>
                <div>
                  <StarsStatic value={restaurantAvg} size="md" />
                  <div className="mt-1 text-xs text-zinc-500">
                    {t("profile.ratingsCount", { n: total })}
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-zinc-500">{t("profile.serviceAvg")}</div>
              <div className="mt-1 text-sm font-semibold text-zinc-800">
                {formatRatingNumber(serviceAvg)} <span className="text-amber-500">★</span>
              </div>
            </div>
          </div>
          </section>
        ) : null}

        {showReviews ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {t("profile.reviewsTitle")}
          </div>
          {loading ? (
            <div className="mt-3 text-sm text-zinc-500">{t("profile.loading")}</div>
          ) : error ? (
            <div className="mt-3 text-sm text-red-500">{error}</div>
          ) : reviews.length === 0 ? (
            <div className="mt-3 text-sm text-zinc-500">{t("profile.noReviews")}</div>
          ) : (
            <ul className="mt-3 space-y-3">
              {reviews.slice(0, 6).map((r, idx) => {
                const rid = r?.id ?? idx;
                const rest = Number(r?.restaurant_rating ?? r?.restaurantRating ?? 0);
                const comment = String(r?.comment || "").trim();
                return (
                  <li key={String(rid)} className="rounded-xl bg-zinc-50 p-3">
                    <div className="flex items-center justify-between">
                      <StarsStatic value={rest} size="sm" />
                      <span className="text-[11px] text-zinc-500">#{rid}</span>
                    </div>
                    {comment ? (
                      <p className="mt-1.5 text-sm text-zinc-700">{comment}</p>
                    ) : (
                      <p className="mt-1.5 text-xs italic text-zinc-400">{t("profile.noComment")}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          </section>
        ) : null}

        {showReviews ? <TemplateRatingCard menuId={menu?.id} variant={templateId} /> : null}
      </div>
    </Modal>
  );
}
