"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import ItemPriceDisplay from "../_shared/parts/ItemPriceDisplay";
import SmartBanner from "../_shared/parts/SmartBanner";
import { resolveThemeColors } from "../../lib/menuSettings";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { menuApi } from "../../features/menu/menu.api";
import {
  computeUnitPrice,
  formatOptionPriceDisplay,
  shouldShowOptionPrice,
} from "../../lib/menu/optionPricing.js";
import PizzaIntroReveal from "./PizzaIntroReveal";
import {
  resolveMotionConfig,
  shouldPlayPizzaIntro,
  usePizzaHeroReveal,
  usePizzaMountReveal,
  usePizzaOverlayReveal,
  usePizzaScrollReveals,
} from "./usePizzaMotion";

const CREAM = "#F9F4EC";
const FOREST = "#1B4332";
const PRICE_RED = "#C41E3A";
const STAR_GOLD = "#FBBF24";
const STAR_INACTIVE = "#C4B8A8";
const WATERMARK =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M30 0L60 30L30 60L0 30Z' fill='none' stroke='%231B4332' stroke-width='0.4' opacity='0.12'/></svg>\")";

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const ArrowLeftIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 18-6-6 6-6" />
  </svg>
);
const SearchIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);
const PlusIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);
const MinusIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
  </svg>
);
const CartIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="21" r="1" />
    <circle cx="19" cy="21" r="1" />
    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
  </svg>
);
const StarIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
const MapPinIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
const PhoneIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.61 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);
const ClockIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

function normalizeOptionId(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatOperatingHoursSummary(operatingHours, t) {
  if (!Array.isArray(operatingHours) || !operatingHours.length) return "";
  const today = DAY_NAMES[new Date().getDay()];
  const row = operatingHours.find((entry) => String(entry?.day || "").toLowerCase() === today);
  if (!row) return "";
  if (row.closed) return t("menu.closed.today");
  const open = String(row.open || "").trim();
  const close = String(row.close || "").trim();
  if (!open || !close) return "";
  return `${open} — ${close}`;
}

function resolvePizzaExtras(extras, menu, settings, t) {
  const bag = extras && typeof extras === "object" ? extras : {};
  const root = settings && typeof settings === "object" ? settings : {};
  return {
    ...bag,
    restaurantLocation: String(bag.restaurantLocation || bag.heroLocation || "").trim(),
    locationUrl: String(bag.locationUrl || root.googleMapLink || "").trim(),
    contactPhone: String(bag.contactPhone || menu?.phone || menu?.whatsapp || root.phone || root.whatsapp || "").trim(),
    openingHours: String(bag.openingHours || formatOperatingHoursSummary(root.operating_hours, t) || "").trim(),
    aboutStory: String(bag.aboutStory || root.description || "").trim(),
  };
}

function normalizeMenuItem(item, category) {
  return {
    ...item,
    image: item?.image || item?.imageUrl || "",
    categoryId: String(category.id),
    categoryName: category.name,
    optionGroups: item.optionGroups || item.option_groups || [],
  };
}

function Flourish({ className, flip, color = FOREST }) {
  return (
    <svg viewBox="0 0 120 24" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      <path data-pizza-flourish-path d="M2 12c8-10 18-10 26 0s18 10 26 0 18-10 26 0 18 10 26 0" fill="none" stroke={color} strokeWidth="1.2" opacity="0.55" />
      <path d="M58 12c-3-4-7-4-10 0 3 4 7 4 10 0" fill="none" stroke={color} strokeWidth="1" opacity="0.7" />
    </svg>
  );
}

function DecorLayer() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <span className="absolute left-3 top-24 text-2xl opacity-80" style={{ transform: "rotate(-18deg)" }}>🌿</span>
      <span className="absolute right-4 top-40 text-2xl opacity-80" style={{ transform: "rotate(22deg)" }}>🌿</span>
      <span className="absolute bottom-40 left-6 text-2xl opacity-80" style={{ transform: "rotate(12deg)" }}>🌿</span>
      <span className="absolute bottom-28 right-2 text-2xl opacity-80" style={{ transform: "rotate(-30deg)" }}>🌿</span>
    </div>
  );
}

function SectionTitle({ children, green = FOREST }) {
  return (
    <div className="overflow-hidden px-6 text-center">
      <h2 data-pizza-section-title className="font-serif text-xl font-semibold uppercase tracking-[0.12em]" style={{ color: green }}>
        {children}
      </h2>
      <Flourish className="mx-auto mt-2 h-4 w-32" color={green} />
    </div>
  );
}

function CategoryPill({ label, onClick, green }) {
  return (
    <button
      type="button"
      data-pizza-card
      onClick={onClick}
      className="w-full rounded-full px-5 py-3 text-center text-xs font-bold uppercase tracking-[0.14em] transition-transform active:scale-[0.98]"
      style={{ backgroundColor: green, color: "#fff" }}
    >
      {label}
    </button>
  );
}

function CircularItemCard({ item, onPress, settings, locale, green }) {
  const { t } = useI18n();
  const unavailable = !isItemAvailable(item);
  return (
    <button
      type="button"
      data-pizza-card
      onClick={onPress}
      disabled={unavailable}
      className={`relative flex flex-col items-center text-center transition-transform active:scale-[0.97]${unavailable ? " opacity-60" : ""}`}
    >
      <div className="relative">
        <div
          className="h-[7.5rem] w-[7.5rem] overflow-hidden rounded-full border-4 shadow-md"
          style={{ borderColor: CREAM, backgroundColor: "#e8e0d4" }}
        >
          {item.image ? (
            <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-4xl">🍕</div>
          )}
        </div>
        {unavailable ? (
          <span
            className="absolute inset-x-0 bottom-0 rounded-full px-2 py-0.5 text-[9px] font-bold text-white"
            style={{ backgroundColor: `${green}cc` }}
          >
            {t("menu.cart.unavailable")}
          </span>
        ) : null}
      </div>
      <h3 className="mt-3 max-w-[9rem] text-sm font-semibold leading-snug" style={{ color: FOREST }}>
        {item.name}
      </h3>
      <div className="mt-1" style={{ color: PRICE_RED }}>
        <ItemPriceDisplay
          item={item}
          settings={settings}
          locale={locale}
          priceClassName="text-sm font-bold"
          saleClassName="text-sm font-bold"
          compareClassName="text-xs line-through opacity-60"
          showBadge={false}
        />
      </div>
    </button>
  );
}

function CartFab({ count, onClick, green, dir, label, motionOn }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute z-30 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg active:scale-95${motionOn ? " pizza-fab-enter" : ""}`}
      style={{
        backgroundColor: green,
        [dir === "rtl" ? "left" : "right"]: "1.25rem",
        bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
      }}
      aria-label={label}
    >
      <CartIcon className="h-6 w-6" />
      {count > 0 ? (
        <span
          className="absolute -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
          style={{ backgroundColor: PRICE_RED, [dir === "rtl" ? "left" : "right"]: "-0.25rem" }}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}

function ProductSheet({ item, onBack, runtime, settings, locale, orderingEnabled, green, motionOn, motionMultiplier }) {
  const { t } = useI18n();
  const sheetRef = useRef(null);
  usePizzaOverlayReveal(sheetRef, {
    motionOn,
    multiplier: motionMultiplier,
    active: Boolean(item),
    imageSelector: "[data-pizza-product-image]",
  });
  const optionGroups = Array.isArray(item?.optionGroups) ? item.optionGroups : [];
  const optionOnlyGroups = optionGroups.filter((g) => (g.kind ?? "option") === "option");
  const preferenceGroups = optionGroups.filter((g) => (g.kind ?? "option") === "preference");

  const [selectedMap, setSelectedMap] = useState(() => {
    const m = new Map();
    for (const g of optionGroups) {
      const min = Math.max(0, Number(g.min_select ?? 0), g.required ? 1 : 0);
      if ((g.kind ?? "option") === "option" && min > 0) {
        m.set(String(g.id), (g.options ?? []).slice(0, min).map((o) => Number(o.id)));
      }
    }
    return m;
  });

  const [preferencesMap, setPreferencesMap] = useState(() => {
    const p = {};
    for (const g of optionGroups) {
      if ((g.kind ?? "option") === "preference") {
        const key = String(g.preference_key ?? "").trim() || String(g.id);
        const min = Math.max(0, Number(g.min_select ?? 0), g.required ? 1 : 0);
        const inputType = g.preference_input_type ?? "single";
        p[key] = inputType === "text" ? "" : min > 0 ? (g.options ?? []).slice(0, min).map((o) => String(o.value ?? o.id)) : [];
      }
    }
    return p;
  });

  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const selectedOptionIds = useMemo(() => {
    const ids = [];
    for (const a of selectedMap.values()) ids.push(...a);
    return [...new Set(ids)];
  }, [selectedMap]);

  const selectedOptions = useMemo(
    () => runtime?.resolveSelectedOptions?.(item, selectedOptionIds) ?? [],
    [item, runtime, selectedOptionIds],
  );

  const totalPrice =
    computeUnitPrice({ basePrice: Number(item?.price || 0), optionGroups: item?.optionGroups, selectedOptions }) * qty;

  const selectionValid = useMemo(() => {
    if (!item) return false;
    const optionValid = runtime?.validateOptionSelection?.(item, selectedOptionIds)?.ok ?? true;
    const prefValid = runtime?.validatePreferenceSelection?.(item, preferencesMap)?.ok ?? true;
    return optionValid && prefValid;
  }, [item, preferencesMap, runtime, selectedOptionIds]);

  function pick(group, optionId, checked) {
    const gid = String(group.id);
    const max = Math.max(1, Number(group.max_select ?? 1));
    const multi = max > 1;
    setSelectedMap((prev) => {
      const next = new Map(prev);
      const cur = new Set(next.get(gid) ?? []);
      const id = normalizeOptionId(optionId);
      if (checked) {
        if (!multi) cur.clear();
        cur.add(id);
        if (multi && cur.size > max) {
          const a = [...cur];
          cur.clear();
          a.slice(a.length - max).forEach((k) => cur.add(k));
        }
      } else cur.delete(id);
      next.set(gid, [...cur]);
      return next;
    });
  }

  function prefKey(g) {
    return String(g.preference_key ?? "").trim() || String(g.id);
  }

  async function handleAdd() {
    if (!item || adding || !selectionValid || !orderingEnabled || !isItemAvailable(item)) return;
    setAdding(true);
    for (let i = 0; i < qty; i += 1) {
      runtime?.addToCart?.(item.id, { optionIds: selectedOptionIds, preferences: preferencesMap });
    }
    setTimeout(() => {
      setAdding(false);
      onBack();
    }, 350);
  }

  if (!item) return null;

  const overlayClass = motionOn ? "animate-in slide-in-from-bottom duration-300" : "";

  return (
    <div ref={sheetRef} className={`absolute inset-0 z-20 flex flex-col overflow-hidden ${overlayClass}`} style={{ backgroundColor: CREAM, color: FOREST }}>
      <div className="flex flex-shrink-0 items-center gap-3 px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90"
          style={{ backgroundColor: `${green}12`, color: green }}
        >
          <ArrowLeftIcon className="h-5 w-5 rotate-180" />
        </button>
        <p className="font-serif text-lg font-semibold">{item.name}</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y px-6 menu-scroll">
        <div className="flex justify-center py-4">
          <div data-pizza-product-image className="h-44 w-44 overflow-hidden rounded-full border-4 shadow-lg" style={{ borderColor: "#fff", backgroundColor: "#e8e0d4" }}>
            {item.image ? (
              <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-6xl">🍕</div>
            )}
          </div>
        </div>
        {item.description ? (
          <p className="mx-auto mb-4 max-w-sm text-center text-sm leading-relaxed opacity-80">{item.description}</p>
        ) : null}
        <div className="mb-6 flex justify-center" style={{ color: PRICE_RED }}>
          <ItemPriceDisplay
            item={item}
            settings={settings}
            locale={locale}
            priceClassName="text-lg font-bold"
            saleClassName="text-lg font-bold"
            compareClassName="text-sm line-through opacity-60"
            showBadge={false}
          />
        </div>

        {optionOnlyGroups.map((group) => {
          const picked = new Set(selectedMap.get(String(group.id)) ?? []);
          const min = Math.max(0, Number(group.min_select ?? 0), group.required ? 1 : 0);
          const max = Math.max(1, Number(group.max_select ?? 1));
          const multi = max > 1;
          return (
            <section key={group.id} className="mb-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold">{group.name}</h3>
                <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ backgroundColor: `${green}12`, color: green }}>
                  {min > 0 ? t("menu.option.required") : t("menu.option.optional")}
                </span>
              </div>
              <div className="space-y-2">
                {(group.options ?? []).map((option) => {
                  const id = normalizeOptionId(option.id);
                  const checked = picked.has(id);
                  return (
                    <label
                      key={option.id}
                      className="flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 active:scale-[0.99]"
                      style={{
                        backgroundColor: checked ? "#fff" : `${green}08`,
                        borderColor: checked ? green : `${green}18`,
                      }}
                    >
                      <span className="text-sm font-semibold">{option.name}</span>
                      {shouldShowOptionPrice({ option, group }) ? (
                        <span className="text-xs font-bold opacity-70">
                          {formatOptionPriceDisplay({ option, group, formatFn: (amount) => formatPrice(amount, settings, locale) })}
                        </span>
                      ) : null}
                      <input type={multi ? "checkbox" : "radio"} checked={checked} onChange={(e) => pick(group, id, e.target.checked)} className="sr-only" />
                    </label>
                  );
                })}
              </div>
            </section>
          );
        })}

        {preferenceGroups.map((group) => {
          const key = prefKey(group);
          const inputType = group.preference_input_type ?? "single";
          return (
            <section key={group.id} className="mb-5">
              <h3 className="mb-3 text-sm font-bold">{group.name}</h3>
              {inputType === "text" ? (
                <textarea
                  value={String(preferencesMap[key] ?? "")}
                  onChange={(e) => setPreferencesMap((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={t("menu.option.notesPlaceholder")}
                  className="w-full resize-none rounded-2xl border px-4 py-3 text-sm outline-none"
                  style={{ backgroundColor: "#fff", borderColor: `${green}28`, color: FOREST }}
                  rows={3}
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(group.options ?? []).map((option) => {
                    const val = String(option.value ?? option.id);
                    const checked = (Array.isArray(preferencesMap[key]) ? preferencesMap[key] : []).includes(val);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          const max = Math.max(1, Number(group.max_select ?? 1));
                          const multi = inputType === "multi" || max > 1;
                          setPreferencesMap((prev) => {
                            const cur = Array.isArray(prev[key]) ? [...prev[key]] : [];
                            const exists = cur.includes(val);
                            const next = exists ? cur.filter((v) => v !== val) : multi ? [...cur, val].slice(-max) : [val];
                            return { ...prev, [key]: next };
                          });
                        }}
                        className="rounded-full px-4 py-2 text-xs font-bold"
                        style={{
                          backgroundColor: checked ? green : `${green}10`,
                          color: checked ? "#fff" : green,
                          border: `1px solid ${green}28`,
                        }}
                      >
                        {option.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {orderingEnabled && isItemAvailable(item) ? (
        <div className="flex-shrink-0 border-t px-5 py-4" style={{ backgroundColor: "#fff", borderColor: `${FOREST}18`, paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}>
          {!selectionValid ? (
            <p className="mb-2 text-center text-xs font-semibold" style={{ color: PRICE_RED }}>{t("menu.option.selectRequired")}</p>
          ) : null}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full px-2 py-1" style={{ backgroundColor: `${green}0d`, border: `1px solid ${green}22` }}>
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-8 w-8 items-center justify-center">
                <MinusIcon className="h-4 w-4" />
              </button>
              <span className="min-w-[1.25rem] text-center text-sm font-bold tabular-nums">{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} className="flex h-8 w-8 items-center justify-center">
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || !selectionValid}
              className="flex h-12 min-w-0 flex-1 items-center justify-center rounded-full text-sm font-bold text-white active:scale-[0.98] disabled:opacity-50"
              style={{ backgroundColor: green }}
            >
              {adding ? t("menu.cart.adding") : t("menu.cart.addFor", { price: formatPrice(totalPrice, settings, locale) })}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ReviewsSheet({ menuId, isBuilder, green, motionOn }) {
  const { t } = useI18n();
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [serviceRating, setServiceRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [publicReviews, setPublicReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    if (!menuId || isBuilder) return;
    setLoadingReviews(true);
    menuApi.getMenuRatings(menuId, { per_page: 10 }).then((res) => {
      if (res && Array.isArray(res.data)) setPublicReviews(res.data);
    }).catch(() => {}).finally(() => setLoadingReviews(false));
  }, [menuId, isBuilder]);

  async function handleSubmit() {
    setError("");
    if (restaurantRating < 1 || serviceRating < 1) {
      setError(t("rating.needStars"));
      return;
    }
    if (isBuilder || !menuId) return;
    setSubmitting(true);
    try {
      await menuApi.submitPublicRating({
        menu_id: Number(menuId),
        restaurant_rating: restaurantRating,
        service_rating: serviceRating,
        comment: comment.trim() || undefined,
        source: "pizza-italian",
      });
      setSuccess(true);
      setComment("");
      setRestaurantRating(0);
      setServiceRating(0);
      const res = await menuApi.getMenuRatings(menuId, { per_page: 10 });
      if (res && Array.isArray(res.data)) setPublicReviews(res.data);
    } catch (err) {
      setError(err?.message || t("rating.submitFail"));
    } finally {
      setSubmitting(false);
    }
  }

  function StarRow({ value, onPick }) {
    return (
      <div className="flex items-center justify-center gap-2" dir="ltr">
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} type="button" onClick={() => onPick(star)} className="active:scale-90 transition-transform">
            <StarIcon className="h-9 w-9" style={{ color: value >= star ? STAR_GOLD : STAR_INACTIVE }} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="px-5 pb-8">
      <div className="text-center">
        <SectionTitle green={green}>{t("rating.title")}</SectionTitle>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed opacity-75">{t("rating.subtitle")}</p>
      </div>

      {success ? (
        <div className="mx-auto mt-8 max-w-sm rounded-3xl p-6 text-center" style={{ backgroundColor: "#fff", border: `1px solid ${green}22` }}>
          <span className="text-4xl">❤️</span>
          <h3 className="mt-4 font-serif text-lg font-semibold">{t("menu.reviews.thanks")}</h3>
          <button type="button" onClick={() => setSuccess(false)} className="mt-5 rounded-full px-6 py-2.5 text-xs font-bold text-white active:scale-95" style={{ backgroundColor: green }}>
            {t("menu.reviews.anotherShort")}
          </button>
        </div>
      ) : (
        <div className="mx-auto mt-8 max-w-sm space-y-5 rounded-3xl p-5" style={{ backgroundColor: "#fff", border: `1px solid ${green}22` }}>
          <div className="rounded-2xl px-4 py-4 text-center" style={{ backgroundColor: `${green}08`, border: `1px solid ${green}14` }}>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] opacity-80">{t("rating.restaurant")}</p>
            <StarRow value={restaurantRating} onPick={setRestaurantRating} />
          </div>
          <div className="rounded-2xl px-4 py-4 text-center" style={{ backgroundColor: `${green}08`, border: `1px solid ${green}14` }}>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] opacity-80">{t("rating.service")}</p>
            <StarRow value={serviceRating} onPick={setServiceRating} />
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("rating.commentPlaceholder")}
            maxLength={1000}
            rows={4}
            className="w-full resize-none rounded-2xl border px-4 py-3 text-sm outline-none text-right"
            style={{ backgroundColor: CREAM, borderColor: `${green}28`, color: FOREST }}
          />
          {error ? <p className="text-center text-xs font-semibold" style={{ color: PRICE_RED }}>{error}</p> : null}
          <button type="button" onClick={handleSubmit} disabled={submitting || isBuilder} className="flex h-12 w-full items-center justify-center rounded-full text-sm font-bold text-white disabled:opacity-50" style={{ backgroundColor: green }}>
            {submitting ? t("rating.sending") : t("rating.submit")}
          </button>
        </div>
      )}

      <div className="mx-auto mt-10 max-w-sm">
        <h3 className="mb-4 text-center font-serif text-base font-semibold">{t("menu.reviews.customers")}</h3>
        {loadingReviews ? (
          <p className="text-center text-sm opacity-70">{t("menu.reviews.loading")}</p>
        ) : publicReviews.length === 0 ? (
          <div className="rounded-2xl p-5 text-center text-sm font-semibold opacity-70" style={{ backgroundColor: "#fff", border: `1px solid ${green}14` }}>
            {t("menu.reviews.none")}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {publicReviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl p-4" style={{ backgroundColor: "#fff", border: `1px solid ${green}14` }}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold">{rev.guest_name || t("menu.reviews.guest")}</h4>
                  <div className="flex items-center gap-0.5" dir="ltr">
                    {[...Array(5)].map((_, idx) => (
                      <StarIcon key={idx} className="h-3 w-3" style={{ color: idx < (rev.restaurant_rating || 0) ? STAR_GOLD : STAR_INACTIVE }} />
                    ))}
                  </div>
                </div>
                <p className="text-xs leading-relaxed opacity-75">{rev.comment || t("menu.reviews.noComment")}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CartSheet({ lines, onBack, runtime, settings, locale, orderingEnabled, green, motionOn, motionMultiplier }) {
  const { t } = useI18n();
  const sheetRef = useRef(null);
  const subtotal = runtime?.cartTotal || 0;
  const overlayClass = motionOn ? "animate-in slide-in-from-bottom duration-300" : "";

  usePizzaOverlayReveal(sheetRef, {
    motionOn,
    multiplier: motionMultiplier,
    active: lines.length > 0,
    lineSelector: "[data-pizza-cart-line]",
  });

  return (
    <div ref={sheetRef} className={`absolute inset-0 z-20 flex flex-col overflow-hidden ${overlayClass}`} style={{ backgroundColor: CREAM, color: FOREST }}>
      <div className="flex flex-shrink-0 items-center gap-3 px-4 pb-2 pt-4">
        <button type="button" onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90" style={{ backgroundColor: `${green}12`, color: green }}>
          <ArrowLeftIcon className="h-5 w-5 rotate-180" />
        </button>
        <p className="font-serif text-lg font-semibold">{t("menu.nav.cart")}</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y px-5 menu-scroll">
        {!lines.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-70">
            <span className="text-5xl">🛒</span>
            <p className="mt-4 text-sm font-semibold">{t("menu.cart.empty")}</p>
          </div>
        ) : (
          lines.map((line) => {
            const item = line.item;
            if (!item) return null;
            const total = Number(line.unitPrice || 0) * line.quantity;
            return (
              <div key={line.id} data-pizza-cart-line className="mb-3 flex items-center gap-3 rounded-2xl p-3" style={{ backgroundColor: "#fff", border: `1px solid ${FOREST}14` }}>
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-full">
                  {item.image ? <img src={resolveAssetUrl(item.image)} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-2xl">🍕</div>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{item.name}</p>
                  <p className="text-xs font-bold" style={{ color: PRICE_RED }}>{formatPrice(total, settings, locale)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => runtime?.setQty?.(line.id, line.quantity - 1)}><MinusIcon className="h-4 w-4" /></button>
                  <span className="text-sm font-bold tabular-nums">{line.quantity}</span>
                  <button type="button" onClick={() => runtime?.setQty?.(line.id, line.quantity + 1)}><PlusIcon className="h-4 w-4" /></button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {lines.length > 0 ? (
        <div className="flex-shrink-0 border-t px-5 py-4" style={{ backgroundColor: "#fff", borderColor: `${FOREST}18`, paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}>
          <div className="mb-3 flex justify-between text-sm font-bold">
            <span>{t("menu.cart.grandTotal")}</span>
            <span style={{ color: PRICE_RED }}>{formatPrice(subtotal, settings, locale)}</span>
          </div>
          <button type="button" disabled={!orderingEnabled} onClick={() => runtime?.setCheckoutOpen?.(true)} className="flex h-12 w-full items-center justify-center rounded-full text-sm font-bold text-white disabled:opacity-50" style={{ backgroundColor: green }}>
            {orderingEnabled ? t("menu.cart.checkout") : t("menu.cart.ordersPaused")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function PizzaItalianTemplate({ menu, categories, settings, runtime, builder }) {
  const { t, dir, locale } = useI18n();
  const { primary: primaryColor } = useMemo(() => resolveThemeColors(settings), [settings]);
  const green = primaryColor || FOREST;
  const isBuilder = !!builder?.enabled;
  const orderingEnabled = isBuilder || Boolean(runtime?.orderingEnabled);
  const cartCount = Number(runtime?.cartCount || 0);
  const { motionOn, multiplier } = resolveMotionConfig(settings);
  const extras = useMemo(() => resolvePizzaExtras(settings?.extras ?? {}, menu, settings, t), [settings, menu, t]);
  const menuLabel = String(extras.menuSubtitle || menu?.name || t("menu.restaurant.defaultName")).trim();
  const logoUrl = settings?.logo || menu?.settings?.logo;

  const scrollRef = useRef(null);
  const heroRefs = useRef({});
  const lastScrollView = useRef("hub");
  const playIntro = shouldPlayPizzaIntro({ menuId: menu?.id, motionOn, isBuilder });
  const [introActive, setIntroActive] = useState(playIntro);
  const [introDone, setIntroDone] = useState(!playIntro);
  const [view, setView] = useState("hub");
  const [viewDirection, setViewDirection] = useState("forward");
  const [searchQ, setSearchQ] = useState("");

  const navigateTo = useCallback((next, direction = "forward") => {
    setViewDirection(direction);
    setView(next);
  }, []);

  useEffect(() => {
    if (view !== "cart" && !view.startsWith("item:")) {
      lastScrollView.current = view;
    }
    scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  const allItems = useMemo(
    () => (categories || []).flatMap((cat) => (cat.items || []).map((item) => normalizeMenuItem(item, cat))),
    [categories],
  );

  const filteredItems = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((i) => i.name.toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q));
  }, [allItems, searchQ]);

  const activeCategory = useMemo(() => {
    if (!view.startsWith("cat:")) return null;
    const id = view.split(":")[1];
    return (categories || []).find((c) => String(c.id) === id) || null;
  }, [view, categories]);

  const activeItem = useMemo(() => {
    if (!view.startsWith("item:")) return null;
    const id = view.split(":")[1];
    return allItems.find((i) => String(i.id) === id) || null;
  }, [view, allItems]);

  const shellClass = isBuilder
    ? "relative mx-auto flex h-[720px] max-h-[720px] min-h-[720px] w-full max-w-md flex-col overflow-hidden"
    : "relative mx-auto flex h-[100dvh] max-h-[100dvh] min-h-[100dvh] w-full max-w-md flex-col overflow-hidden";

  const viewAnimClass = motionOn ? (viewDirection === "back" ? "pizza-view-enter-back" : "pizza-view-enter-forward") : "";

  const showCartOverlay = view === "cart";
  const showProductOverlay = view.startsWith("item:") && activeItem;

  usePizzaHeroReveal(heroRefs, { motionOn, multiplier, active: view === "hub", introDone });
  usePizzaScrollReveals(scrollRef, {
    motionOn,
    multiplier,
    viewKey: view === "hub" && introDone ? `hub-${searchQ}` : "off",
  });
  usePizzaMountReveal(scrollRef, {
    motionOn,
    multiplier,
    viewKey: view.startsWith("cat:") ? view : "off",
    selector: "[data-pizza-mount-section]",
  });

  function renderHub() {
    return (
      <>
        <div ref={(el) => { heroRefs.current.hero = el; }} className={`px-6 pb-2 pt-8 text-center${motionOn && !introDone ? " opacity-0" : ""}`}>
          {logoUrl ? (
            <div ref={(el) => { heroRefs.current.logo = el; }} className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 shadow-md" style={{ borderColor: "#fff", backgroundColor: "#fff" }}>
              <img src={resolveAssetUrl(logoUrl)} alt="" className="h-full w-full object-cover" />
            </div>
          ) : null}
          <div ref={(el) => { heroRefs.current.flourishTop = el; }}>
            <Flourish className="mx-auto h-5 w-40" color={green} />
          </div>
          <p ref={(el) => { heroRefs.current.subtitle = el; }} className="mt-3 text-[10px] font-bold uppercase tracking-[0.28em] opacity-75">{menuLabel}</p>
          <h1 ref={(el) => { heroRefs.current.title = el; }} className="mt-2 font-serif text-4xl font-semibold uppercase tracking-[0.08em]" style={{ color: green }}>
            {t("tmpl.pizza.menuTitle")}
          </h1>
          <div ref={(el) => { heroRefs.current.flourishBottom = el; }}>
            <Flourish className="mx-auto mt-3 h-5 w-40" color={green} flip />
          </div>
        </div>

        <section ref={(el) => { heroRefs.current.search = el; }} className="px-8 pb-2">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={t("menu.search.placeholder")}
              className="w-full rounded-full border py-3 pr-11 pl-4 text-sm outline-none"
              style={{ backgroundColor: "#fff", borderColor: `${green}22`, color: FOREST }}
            />
          </div>
        </section>

        {!orderingEnabled ? (
          <section data-pizza-section className="mx-8 mb-4 rounded-2xl px-4 py-3 text-center text-sm font-bold" style={{ backgroundColor: `${PRICE_RED}12`, color: PRICE_RED, border: `1px solid ${PRICE_RED}28` }}>
            {t("menu.closed.banner")}
          </section>
        ) : null}

        <section data-pizza-section className="px-8">
          <SmartBanner variant="pizza" settings={settings} flatItems={allItems} locale={locale} primaryColor={green} />
        </section>

        {!searchQ ? (
          <section data-pizza-section className="mt-4 flex flex-col gap-3 px-8">
            {(categories || []).map((cat) => (
              <CategoryPill key={cat.id} label={cat.name} green={green} onClick={() => navigateTo(`cat:${cat.id}`)} />
            ))}
          </section>
        ) : null}

        <section data-pizza-section className="mt-6 px-8">
          <button
            type="button"
            onClick={() => navigateTo("reviews")}
            className="flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] active:scale-[0.98]"
            style={{ backgroundColor: `${green}12`, color: green, border: `1px solid ${green}28` }}
          >
            <StarIcon className="h-4 w-4" style={{ color: STAR_GOLD }} />
            {t("rating.title")}
          </button>
        </section>

        {searchQ ? (
          <section data-pizza-section className="mt-8 px-6">
            <SectionTitle green={green}>{t("menu.search.resultsCount", { count: filteredItems.length })}</SectionTitle>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8">
              {filteredItems.map((item) => (
                <CircularItemCard
                  key={item.id}
                  item={item}
                  settings={settings}
                  locale={locale}
                  green={green}
                  onPress={() => navigateTo(`item:${item.id}`)}
                />
              ))}
            </div>
          </section>
        ) : (
          (categories || []).map((cat) => {
            const catItems = allItems.filter((i) => i.categoryId === String(cat.id));
            if (!catItems.length) return null;
            return (
              <section key={cat.id} data-pizza-section className="mt-10">
                <SectionTitle green={green}>{cat.name}</SectionTitle>
                <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 px-6">
                  {catItems.map((item) => (
                    <CircularItemCard
                      key={item.id}
                      item={item}
                      settings={settings}
                      locale={locale}
                      green={green}
                      onPress={() => navigateTo(`item:${item.id}`)}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}

        {(extras.restaurantLocation || extras.contactPhone || extras.openingHours || extras.aboutStory) ? (
          <section data-pizza-section className="mx-6 mt-12 mb-6 rounded-3xl p-5" style={{ backgroundColor: "#fff", border: `1px solid ${green}18` }}>
            <h3 data-pizza-section-title className="mb-4 text-center font-serif text-base font-semibold">{t("menu.restaurant.ourStory")}</h3>
            {extras.aboutStory ? <p className="mb-4 text-center text-sm leading-relaxed opacity-80">{extras.aboutStory}</p> : null}
            <div className="space-y-3 text-sm">
              {extras.restaurantLocation ? (
                <div className="flex items-center gap-3">
                  <MapPinIcon className="h-4 w-4 flex-shrink-0 opacity-70" />
                  <span>{extras.restaurantLocation}</span>
                </div>
              ) : null}
              {extras.contactPhone ? (
                <div className="flex items-center gap-3">
                  <PhoneIcon className="h-4 w-4 flex-shrink-0 opacity-70" />
                  <span>{extras.contactPhone}</span>
                </div>
              ) : null}
              {extras.openingHours ? (
                <div className="flex items-center gap-3">
                  <ClockIcon className="h-4 w-4 flex-shrink-0 opacity-70" />
                  <span>{extras.openingHours}</span>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </>
    );
  }

  function renderCategory() {
    if (!activeCategory) return null;
    return (
      <>
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          <button type="button" onClick={() => navigateTo("hub", "back")} className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90" style={{ backgroundColor: `${green}12`, color: green }}>
            <ArrowLeftIcon className="h-5 w-5 rotate-180" />
          </button>
        </div>
        <div data-pizza-mount-section>
          <SectionTitle green={green}>{activeCategory.name}</SectionTitle>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 px-6 pb-8">
            {(activeCategory.items || []).map((raw) => {
              const item = normalizeMenuItem(raw, activeCategory);
              return (
                <CircularItemCard
                  key={item.id}
                  item={item}
                  settings={settings}
                  locale={locale}
                  green={green}
                  onPress={() => navigateTo(`item:${item.id}`)}
                />
              );
            })}
          </div>
        </div>
      </>
    );
  }

  function renderScrollContent() {
    if (view === "reviews") {
      return (
        <>
          <div className="flex items-center gap-3 px-4 pb-2 pt-4">
            <button type="button" onClick={() => navigateTo("hub", "back")} className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90" style={{ backgroundColor: `${green}12`, color: green }}>
              <ArrowLeftIcon className="h-5 w-5 rotate-180" />
            </button>
          </div>
          <ReviewsSheet menuId={menu?.id} isBuilder={isBuilder} green={green} motionOn={motionOn} />
        </>
      );
    }
    if (view.startsWith("cat:")) return renderCategory();
    return renderHub();
  }

  return (
    <div
      dir={dir}
      className={shellClass}
      style={{
        backgroundColor: CREAM,
        color: FOREST,
        backgroundImage: `${WATERMARK}, radial-gradient(circle at 20% 10%, rgba(27,67,50,0.04) 0%, transparent 42%), radial-gradient(circle at 80% 90%, rgba(27,67,50,0.05) 0%, transparent 38%)`,
        backgroundSize: "28px 28px, auto, auto",
        "--menu-scroll-thumb": green,
      }}
    >
      <DecorLayer />

      {introActive ? (
        <PizzaIntroReveal
          active={introActive}
          menuId={menu?.id}
          logoUrl={logoUrl}
          menuLabel={menuLabel}
          menuTitle={t("tmpl.pizza.menuTitle")}
          green={green}
          multiplier={multiplier}
          onDone={() => {
            setIntroActive(false);
            setIntroDone(true);
          }}
        />
      ) : null}

      <div
        ref={scrollRef}
        className="relative z-10 min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y menu-scroll"
        style={{ paddingBottom: "max(6rem, calc(5rem + env(safe-area-inset-bottom, 0px)))" }}
      >
        <div key={view.startsWith("item:") || view === "cart" ? "overlay-bg" : view} className={viewAnimClass}>
          {renderScrollContent()}
        </div>
      </div>

      {!showCartOverlay && !showProductOverlay ? (
        <CartFab count={cartCount} onClick={() => navigateTo("cart")} green={green} dir={dir} label={t("menu.nav.cart")} motionOn={motionOn && introDone} />
      ) : null}

      {showProductOverlay ? (
        <ProductSheet
          item={activeItem}
          onBack={() => {
            const catId = activeItem?.categoryId;
            if (catId && (categories || []).some((c) => String(c.id) === catId)) {
              navigateTo(`cat:${catId}`, "back");
            } else {
              navigateTo(lastScrollView.current || "hub", "back");
            }
          }}
          runtime={runtime}
          settings={settings}
          locale={locale}
          orderingEnabled={orderingEnabled}
          green={green}
          motionOn={motionOn}
          motionMultiplier={multiplier}
        />
      ) : null}

      {showCartOverlay ? (
        <CartSheet
          lines={runtime?.cartLines || []}
          onBack={() => navigateTo(lastScrollView.current || "hub", "back")}
          runtime={runtime}
          settings={settings}
          locale={locale}
          orderingEnabled={orderingEnabled}
          green={green}
          motionOn={motionOn}
          motionMultiplier={multiplier}
        />
      ) : null}
    </div>
  );
}
