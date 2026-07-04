"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import ItemPriceDisplay from "../_shared/parts/ItemPriceDisplay";
import { resolveThemeColors } from "../../lib/menuSettings";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { menuApi } from "../../features/menu/menu.api";

const CREAM = "#F9F4EC";
const FOREST = "#1B4332";
const PRICE_RED = "#C41E3A";

const ArrowLeftIcon = (p) => (
  <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 18-6-6 6-6" />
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

const STAR_GOLD = "#FBBF24";
const STAR_INACTIVE = "#C4B8A8";

function normalizeMenuItem(item, category) {
  return {
    ...item,
    image: item?.image || item?.imageUrl || "",
    categoryId: String(category.id),
    categoryName: category.name,
    optionGroups: item.optionGroups || item.option_groups || [],
  };
}

function Flourish({ className, flip }) {
  return (
    <svg
      viewBox="0 0 120 24"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden
    >
      <path
        d="M2 12c8-10 18-10 26 0s18 10 26 0 18-10 26 0 18 10 26 0"
        fill="none"
        stroke={FOREST}
        strokeWidth="1.2"
        opacity="0.55"
      />
      <path d="M58 12c-3-4-7-4-10 0 3 4 7 4 10 0" fill="none" stroke={FOREST} strokeWidth="1" opacity="0.7" />
    </svg>
  );
}

function Leaf({ className, rotate = 0 }) {
  return (
    <span
      className={`pointer-events-none absolute text-2xl opacity-80 ${className || ""}`}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden
    >
      🌿
    </span>
  );
}

function PizzaDivider() {
  return (
    <div className="relative my-6 flex items-center justify-center gap-3 px-6">
      <div className="h-px flex-1" style={{ backgroundColor: `${FOREST}33` }} />
      <span className="text-lg" aria-hidden>
        🍕
      </span>
      <div className="h-px flex-1" style={{ backgroundColor: `${FOREST}33` }} />
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div className="relative px-6 text-center">
      <Leaf className="-left-1 top-0" rotate={-25} />
      <Leaf className="-right-1 top-1" rotate={35} />
      <h2
        className="font-serif text-xl font-semibold uppercase tracking-[0.12em]"
        style={{ color: FOREST }}
      >
        {children}
      </h2>
      <Flourish className="mx-auto mt-2 h-4 w-32" />
    </div>
  );
}

function CategoryPill({ label, active, onClick, green }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-full px-5 py-3 text-center text-xs font-bold uppercase tracking-[0.14em] transition-transform active:scale-[0.98]"
      style={{
        backgroundColor: active ? green : green,
        color: "#fff",
        boxShadow: active ? `0 6px 18px -8px ${green}` : "none",
      }}
    >
      {label}
    </button>
  );
}

function CircularItemCard({ item, onPress, settings, locale }) {
  const unavailable = !isItemAvailable(item);
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={unavailable}
      className={`flex flex-col items-center text-center transition-transform active:scale-[0.97]${unavailable ? " opacity-60" : ""}`}
    >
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

function ProductSheet({ item, onBack, runtime, settings, locale, orderingEnabled, green }) {
  const { t } = useI18n();
  const [qty, setQty] = useState(1);
  const optionGroups = item?.optionGroups || [];
  const hasOptions = optionGroups.length > 0;
  const unitPrice = Number(item?.price || 0);
  const total = unitPrice * qty;

  const handleAdd = () => {
    if (!orderingEnabled || !isItemAvailable(item)) return;
    if (hasOptions) return;
    for (let i = 0; i < qty; i += 1) runtime?.addToCart?.(item.id);
    onBack();
  };

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ backgroundColor: CREAM, color: FOREST }}>
      <div className="flex items-center gap-3 px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90"
          style={{ backgroundColor: `${FOREST}12`, color: FOREST }}
        >
          <ArrowLeftIcon className="h-5 w-5 rotate-180" />
        </button>
        <p className="font-serif text-lg font-semibold">{item.name}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-28 menu-scroll">
        <div className="flex justify-center py-4">
          <div
            className="h-44 w-44 overflow-hidden rounded-full border-4 shadow-lg"
            style={{ borderColor: "#fff", backgroundColor: "#e8e0d4" }}
          >
            {item.image ? (
              <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-6xl">🍕</div>
            )}
          </div>
        </div>
        {item.description ? (
          <p className="mx-auto max-w-sm text-center text-sm leading-relaxed opacity-80">{item.description}</p>
        ) : null}
        <div className="mt-4 flex justify-center" style={{ color: PRICE_RED }}>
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
        {hasOptions ? (
          <p className="mt-6 text-center text-xs font-semibold opacity-70">{t("menu.option.selectRequired")}</p>
        ) : null}
      </div>
      {orderingEnabled && isItemAvailable(item) ? (
        <div
          className="absolute inset-x-0 bottom-0 border-t px-5 py-4"
          style={{ backgroundColor: "#fff", borderColor: `${FOREST}18` }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2 rounded-full px-2 py-1"
              style={{ backgroundColor: `${FOREST}0d`, border: `1px solid ${FOREST}22` }}
            >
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
              disabled={hasOptions}
              className="flex h-12 min-w-0 flex-1 items-center justify-center rounded-full text-sm font-bold text-white active:scale-[0.98] disabled:opacity-50"
              style={{ backgroundColor: green }}
            >
              {hasOptions
                ? t("menu.option.selectRequired")
                : t("menu.cart.addFor", { price: formatPrice(total, settings, locale) })}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StarRow({ value, onPick }) {
  return (
    <div className="flex items-center justify-center gap-2" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onPick(star)}
          className="active:scale-90 transition-transform"
          aria-label={`star-${star}`}
        >
          <StarIcon className="h-9 w-9" style={{ color: value >= star ? STAR_GOLD : STAR_INACTIVE }} />
        </button>
      ))}
    </div>
  );
}

function ReviewsSheet({
  menuId,
  isBuilder,
  onBack,
  green,
}) {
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
    menuApi
      .getMenuRatings(menuId, { per_page: 10 })
      .then((res) => {
        if (res && Array.isArray(res.data)) setPublicReviews(res.data);
      })
      .catch(() => {})
      .finally(() => setLoadingReviews(false));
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

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ backgroundColor: CREAM, color: FOREST }}>
      <div className="flex items-center gap-3 px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90"
          style={{ backgroundColor: `${green}12`, color: green }}
        >
          <ArrowLeftIcon className="h-5 w-5 rotate-180" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-28 menu-scroll">
        <div className="text-center">
          <SectionTitle>{t("rating.title")}</SectionTitle>
          <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed opacity-75">{t("rating.subtitle")}</p>
        </div>

        {success ? (
          <div
            className="mx-auto mt-8 max-w-sm rounded-3xl p-6 text-center"
            style={{ backgroundColor: "#fff", border: `1px solid ${green}22` }}
          >
            <span className="text-4xl">❤️</span>
            <h3 className="mt-4 font-serif text-lg font-semibold">{t("menu.reviews.thanks")}</h3>
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="mt-5 rounded-full px-6 py-2.5 text-xs font-bold text-white active:scale-95"
              style={{ backgroundColor: green }}
            >
              {t("menu.reviews.anotherShort")}
            </button>
          </div>
        ) : (
          <div
            className="mx-auto mt-8 max-w-sm space-y-5 rounded-3xl p-5"
            style={{ backgroundColor: "#fff", border: `1px solid ${green}22` }}
          >
            <div
              className="rounded-2xl px-4 py-4 text-center"
              style={{ backgroundColor: `${green}08`, border: `1px solid ${green}14` }}
            >
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] opacity-80">{t("rating.restaurant")}</p>
              <StarRow value={restaurantRating} onPick={setRestaurantRating} />
            </div>

            <div
              className="rounded-2xl px-4 py-4 text-center"
              style={{ backgroundColor: `${green}08`, border: `1px solid ${green}14` }}
            >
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
              style={{
                backgroundColor: CREAM,
                borderColor: `${green}28`,
                color: FOREST,
              }}
            />

            {error ? <p className="text-center text-xs font-semibold" style={{ color: PRICE_RED }}>{error}</p> : null}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || isBuilder}
              className="flex h-12 w-full items-center justify-center rounded-full text-sm font-bold text-white active:scale-[0.98] disabled:opacity-50"
              style={{ backgroundColor: green }}
            >
              {submitting ? t("rating.sending") : t("rating.submit")}
            </button>
          </div>
        )}

        <div className="mx-auto mt-10 max-w-sm">
          <h3 className="mb-4 text-center font-serif text-base font-semibold">{t("menu.reviews.customers")}</h3>
          {loadingReviews ? (
            <p className="text-center text-sm opacity-70">{t("menu.reviews.loading")}</p>
          ) : publicReviews.length === 0 ? (
            <div
              className="rounded-2xl p-5 text-center text-sm font-semibold opacity-70"
              style={{ backgroundColor: "#fff", border: `1px solid ${green}14` }}
            >
              {t("menu.reviews.none")}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {publicReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl p-4"
                  style={{ backgroundColor: "#fff", border: `1px solid ${green}14` }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold">{rev.guest_name || t("menu.reviews.guest")}</h4>
                    <div className="flex items-center gap-0.5" dir="ltr">
                      {[...Array(5)].map((_, idx) => (
                        <StarIcon
                          key={idx}
                          className="h-3 w-3"
                          style={{ color: idx < (rev.restaurant_rating || 0) ? STAR_GOLD : STAR_INACTIVE }}
                        />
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
    </div>
  );
}

function CartSheet({ lines, onBack, runtime, settings, locale, orderingEnabled, green }) {
  const { t } = useI18n();
  const subtotal = runtime?.cartTotal || 0;

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ backgroundColor: CREAM, color: FOREST }}>
      <div className="flex items-center gap-3 px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90"
          style={{ backgroundColor: `${FOREST}12`, color: FOREST }}
        >
          <ArrowLeftIcon className="h-5 w-5 rotate-180" />
        </button>
        <p className="font-serif text-lg font-semibold">{t("menu.nav.cart")}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-28 menu-scroll">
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
              <div
                key={line.id}
                className="mb-3 flex items-center gap-3 rounded-2xl p-3"
                style={{ backgroundColor: "#fff", border: `1px solid ${FOREST}14` }}
              >
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-full">
                  {item.image ? (
                    <img src={resolveAssetUrl(item.image)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl">🍕</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{item.name}</p>
                  <p className="text-xs font-bold" style={{ color: PRICE_RED }}>
                    {formatPrice(total, settings, locale)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => runtime?.setQty?.(line.id, line.quantity - 1)}>
                    <MinusIcon className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-bold tabular-nums">{line.quantity}</span>
                  <button type="button" onClick={() => runtime?.setQty?.(line.id, line.quantity + 1)}>
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      {lines.length > 0 ? (
        <div className="absolute inset-x-0 bottom-0 border-t px-5 py-4" style={{ backgroundColor: "#fff", borderColor: `${FOREST}18` }}>
          <div className="mb-3 flex justify-between text-sm font-bold">
            <span>{t("menu.cart.grandTotal")}</span>
            <span style={{ color: PRICE_RED }}>{formatPrice(subtotal, settings, locale)}</span>
          </div>
          <button
            type="button"
            disabled={!orderingEnabled}
            onClick={() => runtime?.setCheckoutOpen?.(true)}
            className="flex h-12 w-full items-center justify-center rounded-full text-sm font-bold text-white active:scale-[0.98] disabled:opacity-50"
            style={{ backgroundColor: green }}
          >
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
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const menuLabel = String(extras.menuSubtitle || menu?.name || t("menu.restaurant.defaultName")).trim();

  const [view, setView] = useState("hub");
  const [activeCategoryId, setActiveCategoryId] = useState(null);

  const allItems = useMemo(
    () => (categories || []).flatMap((cat) => (cat.items || []).map((item) => normalizeMenuItem(item, cat))),
    [categories],
  );

  const activeCategory = useMemo(
    () => (categories || []).find((c) => String(c.id) === String(activeCategoryId)) || null,
    [categories, activeCategoryId],
  );

  const activeItem = useMemo(() => {
    if (!view.startsWith("item:")) return null;
    const id = view.split(":")[1];
    return allItems.find((i) => String(i.id) === id) || null;
  }, [view, allItems]);

  const openCategory = useCallback((id) => {
    setActiveCategoryId(id);
    setView(`cat:${id}`);
  }, []);

  const shellClass = isBuilder
    ? "relative mx-auto flex h-[720px] max-h-[720px] min-h-[720px] w-full max-w-md flex-col overflow-hidden"
    : "relative mx-auto flex h-[100dvh] max-h-[100dvh] min-h-[100dvh] w-full max-w-md flex-col overflow-hidden";

  if (view.startsWith("item:") && activeItem) {
    return (
      <div dir={dir} className={shellClass}>
        <ProductSheet
          item={activeItem}
          onBack={() => setView(activeCategoryId ? `cat:${activeCategoryId}` : "hub")}
          runtime={runtime}
          settings={settings}
          locale={locale}
          orderingEnabled={orderingEnabled}
          green={green}
        />
      </div>
    );
  }

  if (view === "cart") {
    return (
      <div dir={dir} className={shellClass}>
        <CartSheet
          lines={runtime?.cartLines || []}
          onBack={() => setView(activeCategoryId ? `cat:${activeCategoryId}` : "hub")}
          runtime={runtime}
          settings={settings}
          locale={locale}
          orderingEnabled={orderingEnabled}
          green={green}
        />
      </div>
    );
  }

  if (view === "reviews") {
    return (
      <div dir={dir} className={shellClass}>
        <ReviewsSheet
          menuId={menu?.id}
          isBuilder={isBuilder}
          onBack={() => setView("hub")}
          green={green}
        />
        <button
          type="button"
          onClick={() => setView("cart")}
          className="absolute bottom-5 z-20 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg active:scale-95"
          style={{
            backgroundColor: green,
            [dir === "rtl" ? "left" : "right"]: "1.25rem",
            bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
          }}
          aria-label={t("menu.nav.cart")}
        >
          <CartIcon className="h-6 w-6" />
          {cartCount > 0 ? (
            <span
              className="absolute -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
              style={{ backgroundColor: PRICE_RED, [dir === "rtl" ? "left" : "right"]: "-0.25rem" }}
            >
              {cartCount}
            </span>
          ) : null}
        </button>
      </div>
    );
  }

  const previewCategory = categories?.[0];
  const previewItems = previewCategory
    ? (previewCategory.items || []).slice(0, 2).map((item) => normalizeMenuItem(item, previewCategory))
    : [];

  return (
    <div
      dir={dir}
      className={shellClass}
      style={{
        backgroundColor: CREAM,
        color: FOREST,
        backgroundImage:
          "radial-gradient(circle at 20% 10%, rgba(27,67,50,0.04) 0%, transparent 42%), radial-gradient(circle at 80% 90%, rgba(27,67,50,0.05) 0%, transparent 38%)",
      }}
    >
      <Leaf className="left-3 top-24" rotate={-18} />
      <Leaf className="right-4 top-40" rotate={22} />
      <Leaf className="left-6 bottom-40" rotate={12} />
      <Leaf className="right-2 bottom-28" rotate={-30} />

      <div className="min-h-0 flex-1 overflow-y-auto menu-scroll pb-24">
        {view.startsWith("cat:") && activeCategory ? (
          <>
            <div className="flex items-center gap-3 px-4 pb-2 pt-4">
              <button
                type="button"
                onClick={() => setView("hub")}
                className="flex h-10 w-10 items-center justify-center rounded-full active:scale-90"
                style={{ backgroundColor: `${green}12`, color: green }}
              >
                <ArrowLeftIcon className="h-5 w-5 rotate-180" />
              </button>
            </div>
            <SectionTitle>{activeCategory.name}</SectionTitle>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 px-6">
              {(activeCategory.items || []).map((raw) => {
                const item = normalizeMenuItem(raw, activeCategory);
                return (
                  <CircularItemCard
                    key={item.id}
                    item={item}
                    settings={settings}
                    locale={locale}
                    onPress={() => setView(`item:${item.id}`)}
                  />
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="px-6 pb-2 pt-8 text-center">
              <Flourish className="mx-auto h-5 w-40" />
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.28em] opacity-75">{menuLabel}</p>
              <h1 className="mt-2 font-serif text-4xl font-semibold uppercase tracking-[0.08em]" style={{ color: green }}>
                {t("tmpl.pizza.menuTitle")}
              </h1>
              <Flourish className="mx-auto mt-3 h-5 w-40" flip />
            </div>

            <div className="mt-8 flex flex-col gap-3 px-8">
              {(categories || []).map((cat) => (
                <CategoryPill
                  key={cat.id}
                  label={cat.name}
                  active={String(activeCategoryId) === String(cat.id)}
                  green={green}
                  onClick={() => openCategory(cat.id)}
                />
              ))}
            </div>

            <div className="mt-6 px-8">
              <button
                type="button"
                onClick={() => setView("reviews")}
                className="flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: `${green}12`,
                  color: green,
                  border: `1px solid ${green}28`,
                }}
              >
                <StarIcon className="h-4 w-4" style={{ color: STAR_GOLD }} />
                {t("rating.title")}
              </button>
            </div>

            {previewItems.length > 0 ? (
              <>
                <PizzaDivider />
                <SectionTitle>{previewCategory.name}</SectionTitle>
                <div className="mt-6 flex justify-center gap-8 px-6">
                  {previewItems.map((item) => (
                    <CircularItemCard
                      key={item.id}
                      item={item}
                      settings={settings}
                      locale={locale}
                      onPress={() => {
                        setActiveCategoryId(previewCategory.id);
                        setView(`item:${item.id}`);
                      }}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setView("cart")}
        className="absolute bottom-5 z-20 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg active:scale-95"
        style={{
          backgroundColor: green,
          [dir === "rtl" ? "left" : "right"]: "1.25rem",
          bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
        }}
        aria-label={t("menu.nav.cart")}
      >
        <CartIcon className="h-6 w-6" />
        {cartCount > 0 ? (
          <span
            className="absolute -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
            style={{ backgroundColor: PRICE_RED, [dir === "rtl" ? "left" : "right"]: "-0.25rem" }}
          >
            {cartCount}
          </span>
        ) : null}
      </button>
    </div>
  );
}
