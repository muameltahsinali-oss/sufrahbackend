"use client";

import { Plus } from "lucide-react";
import { cn } from "../../../components/ui/cn";
import { initials } from "../utils/initials";
import { hasItemCustomization } from "../utils/hasItemCustomization";
import { formatPrice } from "../utils/formatPrice";
import ItemPriceDisplay from "./ItemPriceDisplay";
import { useLocaleStore } from "../../../store/localeStore";
import { useHydrationSafeLocale } from "../../../lib/hooks/useHydrationSafeLocale";
import { isItemAvailable } from "../../../lib/menu/itemAvailability";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useToastStore } from "../../../components/ui/toastStore";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";

function itemImageClassName(item, settings, coverClassName) {
  const logo = resolveAssetUrl(settings?.logo);
  if (logo && String(item?.image || "") === logo) {
    return coverClassName.replace(/\bobject-cover\b/g, "object-contain") + " p-2";
  }
  return coverClassName;
}

/**
 * Versatile item card. Variants:
 *  - card    : photo on top, info below (grid)
 *  - list    : photo left small, info middle, action right
 *  - minimal : no image, typography-focused (fine-dining)
 *  - editorial: wide media + serif typography (dish-editorial)
 *  - poster  : large square photo, overlay text (bakery / kids)
 */
export default function ItemCard({
  item,
  settings,
  runtime,
  variant = "card",
  tone = "light",
  showImages = true,
  addLabel = "إضافة",
  customizeLabel = "تخصيص",
  unavailableLabel = "غير متوفر",
  categoryName,
}) {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const storeLocale = useLocaleStore((s) => s.locale);
  const locale = useHydrationSafeLocale(storeLocale);
  const isDark = tone === "dark" || tone === "neon";
  const customizable = hasItemCustomization(item);
  const orderingEnabled = Boolean(runtime?.orderingEnabled);
  const unavailable = !isItemAvailable(item);
  const handleOpenDetail = () => runtime?.openItemDetail?.(String(item.id));
  const resolvedAddLabel = addLabel === "إضافة" ? t("menu.mall.add") : addLabel;
  const resolvedCustomizeLabel = customizeLabel === "تخصيص" ? t("menu.mall.customize") : customizeLabel;
  const resolvedUnavailableLabel = unavailableLabel === "غير متوفر" ? t("menu.mall.unavailable") : unavailableLabel;

  function handleQuickAdd(e) {
    e.stopPropagation();
    if (unavailable || !orderingEnabled) return;
    if (customizable) {
      handleOpenDetail();
      return;
    }
    const ok = runtime?.addToCart?.(String(item.id));
    if (ok) {
      pushToast({
        title: t("menu.mall.addedToCart"),
        message: String(item?.name || ""),
        variant: "success",
      });
    }
  }

  const surface = isDark
    ? "bg-zinc-950 border border-white/10"
    : "bg-white border border-zinc-200/70";
  const text = isDark ? "text-white" : "text-zinc-900";
  const muted = isDark ? "text-white/65" : "text-zinc-600";

  const action = unavailable ? (
    <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold", isDark ? "border-white/15 bg-white/5 text-white/80" : "border-zinc-200 bg-zinc-50 text-zinc-700")}>
      {resolvedUnavailableLabel}
    </span>
  ) : orderingEnabled ? (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleOpenDetail();
      }}
      disabled={unavailable}
      className={cn(
        "shrink-0 rounded-full px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50",
        "hover:scale-[1.02] active:scale-[0.98]",
      )}
      style={{ background: "var(--safrah-primary)" }}
    >
      {customizable ? resolvedCustomizeLabel : resolvedAddLabel}
    </button>
  ) : null;

  const editorialAction = unavailable ? (
    <span
      className={cn(
        "grid h-10 min-w-[40px] place-items-center border text-[11px] font-semibold",
        isDark ? "border-white/20 bg-zinc-900 text-zinc-200" : "border-zinc-900 bg-white text-zinc-900",
      )}
    >
      {resolvedUnavailableLabel}
    </span>
  ) : orderingEnabled ? (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleOpenDetail();
      }}
      disabled={unavailable}
      aria-label={customizable ? resolvedCustomizeLabel : resolvedAddLabel}
      className={cn(
        "grid h-10 min-w-[40px] place-items-center border text-xl font-semibold leading-none transition disabled:opacity-50",
        isDark
          ? "border-white/25 bg-zinc-900 text-zinc-100 hover:bg-zinc-800"
          : "border-zinc-900 bg-white text-zinc-900 hover:bg-zinc-100",
      )}
    >
      +
    </button>
  ) : null;

  if (variant === "mall-delivery") {
    const deliveryAction = unavailable ? (
      <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500">
        {resolvedUnavailableLabel}
      </span>
    ) : orderingEnabled ? (
      <button
        type="button"
        onClick={handleQuickAdd}
        disabled={unavailable}
        aria-label={customizable ? resolvedCustomizeLabel : resolvedAddLabel}
        className="flex shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-sm transition hover:scale-105 active:scale-95 disabled:opacity-50"
        style={{
          width: "var(--mall-add-btn-size, 2.25rem)",
          height: "var(--mall-add-btn-size, 2.25rem)",
        }}
      >
        <Plus className="h-5 w-5" strokeWidth={2.5} />
      </button>
    ) : null;

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        className={cn(
          "flex items-center gap-3 rounded-[var(--mall-item-radius,1rem)] border border-slate-200/80 bg-white p-2.5 shadow-sm transition active:scale-[0.99]",
          unavailable ? "opacity-70" : null,
        )}
      >
        {showImages ? (
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
            {item.image ? (
              <img src={String(item.image)} alt="" className={itemImageClassName(item, settings, "h-full w-full object-cover")} loading="lazy" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-brand/5 text-xs font-bold text-brand">
                {initials(item.name)}
              </div>
            )}
          </div>
        ) : null}
        <div className="min-w-0 flex-1 text-start">
          <p className="line-clamp-2 text-sm font-bold text-slate-900">{item.name}</p>
          {item.description ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] leading-snug text-slate-500">{item.description}</p>
          ) : null}
          <ItemPriceDisplay
            item={item}
            settings={settings}
            locale={locale}
            className="mt-1"
            priceClassName="text-sm font-extrabold text-brand"
          />
        </div>
        {deliveryAction}
      </div>
    );
  }

  if (variant === "mall-list") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
          unavailable ? "opacity-70" : null,
        )}
      >
        {showImages ? (
          <div className="h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
            {item.image ? (
              <img src={String(item.image)} alt="" className={itemImageClassName(item, settings, "h-full w-full object-cover")} loading="lazy" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-brand/5 text-xs font-bold text-brand">
                {initials(item.name)}
              </div>
            )}
          </div>
        ) : null}
        <div className="min-w-0 flex-1 text-start">
          <p className="line-clamp-2 text-sm font-bold text-slate-900">{item.name}</p>
          {item.description ? (
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">{item.description}</p>
          ) : null}
          <ItemPriceDisplay
            item={item}
            settings={settings}
            locale={locale}
            className="mt-1"
            priceClassName="text-sm font-extrabold text-brand"
          />
        </div>
        {action}
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        className={cn(
          "flex items-center justify-between gap-4 rounded-[var(--safrah-radius)] p-4 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card",
          surface,
          unavailable ? "opacity-70" : null,
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {showImages ? (
            <div className={cn("h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border", isDark ? "border-white/10 bg-white/5" : "border-zinc-200 bg-zinc-50")}>
              {item.image ? (
                 
                <img src={String(item.image)} alt="" className={itemImageClassName(item, settings, "h-full w-full object-cover")} loading="lazy" />
              ) : (
                <div className={cn("grid h-full w-full place-items-center text-sm font-semibold", muted)}>
                  {initials(item.name)}
                </div>
              )}
            </div>
          ) : null}
          <div className="min-w-0">
            <div className={cn("truncate text-sm font-semibold", text)}>{item.name}</div>
            <ItemPriceDisplay item={item} settings={settings} locale={locale} className="mt-1" />
            {categoryName ? <div className={cn("mt-0.5 text-[11px]", muted)}>{categoryName}</div> : null}
          </div>
        </div>
        {action}
      </div>
    );
  }

  if (variant === "minimal") {
    return (
      <div className={cn("flex items-baseline justify-between gap-4 border-b py-4", isDark ? "border-white/10" : "border-zinc-200/70", unavailable ? "opacity-70" : null)}>
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        className={cn("flex flex-1 items-baseline justify-between gap-4")}
      >
        <div className="min-w-0 flex-1">
          <div className={cn("truncate text-base font-semibold tracking-tight", text)}>{item.name}</div>
          {categoryName ? <div className={cn("mt-1 text-[11px] uppercase tracking-wider", muted)}>{categoryName}</div> : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <ItemPriceDisplay item={item} settings={settings} locale={locale} priceClassName={cn("text-base font-semibold", text)} />
          {action}
        </div>
      </div>
      </div>
    );
  }

  if (variant === "editorial") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        className={cn(
          "group overflow-hidden rounded-[var(--safrah-radius)] border transition hover:-translate-y-[1px] hover:shadow-card",
          isDark ? "border-white/15 bg-zinc-900/70" : "border-zinc-200 bg-white/90",
          unavailable ? "opacity-70" : null,
        )}
      >
        <div className="flex items-stretch gap-3 p-3 sm:p-3.5">
          {showImages ? (
            <div className={cn("h-24 w-28 shrink-0 overflow-hidden rounded-[var(--safrah-radius)] border sm:h-28 sm:w-36", isDark ? "border-white/15 bg-black/25" : "border-zinc-200 bg-zinc-50")}>
              {item.image ? (
                 
                <img src={String(item.image)} alt="" className={itemImageClassName(item, settings, "h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]")} loading="lazy" />
              ) : (
                <div className={cn("grid h-full w-full place-items-center text-sm font-semibold", muted)}>
                  {initials(item.name)}
                </div>
              )}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
            <div className="min-w-0">
              {categoryName ? <div className={cn("mb-1 text-[11px] uppercase tracking-[0.14em]", muted)}>{categoryName}</div> : null}
              <div className={cn("truncate font-serif text-base font-semibold tracking-tight sm:text-lg", text)}>{item.name}</div>
              <div className={cn("mt-1 text-sm leading-relaxed", muted)}>{item.description || " "}</div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t pt-2.5" style={{ borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(39,39,42,0.14)" }}>
              <ItemPriceDisplay
                item={item}
                settings={settings}
                locale={locale}
                priceClassName={cn("text-sm font-semibold tabular-nums", text)}
                saleClassName="text-sm font-semibold text-emerald-600 tabular-nums"
              />
              {editorialAction}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "poster") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpenDetail}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenDetail();
          }
        }}
        className={cn(
          "group relative overflow-hidden rounded-[var(--safrah-radius)] shadow-soft transition hover:-translate-y-[2px] hover:shadow-card",
          surface,
          unavailable ? "opacity-70" : null,
        )}
      >
        {showImages ? (
          <div className="relative aspect-square w-full overflow-hidden bg-zinc-100">
            {item.image ? (
               
              <img src={String(item.image)} alt="" className={itemImageClassName(item, settings, "h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]")} loading="lazy" />
            ) : (
              <div
                className="grid h-full w-full place-items-center text-2xl font-bold text-white"
                style={{ background: "linear-gradient(135deg, var(--safrah-primary), var(--safrah-accent, var(--safrah-primary)))" }}
              >
                {initials(item.name)}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-4 text-white">
              <div className="truncate text-sm font-semibold">{item.name}</div>
              <div className="mt-0.5">
                <ItemPriceDisplay
                  item={item}
                  settings={settings}
                  locale={locale}
                  priceClassName="text-sm font-semibold text-white"
                  compareClassName="text-xs text-white/70 line-through"
                  saleClassName="text-sm font-semibold text-white"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4">
            <div className={cn("text-sm font-semibold", text)}>{item.name}</div>
            <ItemPriceDisplay item={item} settings={settings} locale={locale} className="mt-1" />
          </div>
        )}
        {action ? (
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <div className={cn("text-[11px]", muted)}>{categoryName || ""}</div>
            {action}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleOpenDetail}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpenDetail();
        }
      }}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[var(--safrah-radius)] shadow-soft transition hover:-translate-y-[1px] hover:shadow-card",
        surface,
        unavailable ? "opacity-70" : null,
      )}
    >
      {showImages ? (
        <div className={cn("aspect-[4/3] w-full shrink-0 overflow-hidden border-b", isDark ? "border-white/10 bg-white/5" : "border-zinc-200/70 bg-zinc-50")}>
          {item.image ? (
             
            <img src={String(item.image)} alt="" className={itemImageClassName(item, settings, "h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]")} loading="lazy" />
          ) : (
            <div className={cn("grid h-full w-full place-items-center text-lg font-semibold", muted)}>
              {initials(item.name)}
            </div>
          )}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-4">
        <div className="min-w-0 flex-1">
          <div className={cn("truncate text-sm font-semibold", text)}>{item.name}</div>
          <ItemPriceDisplay item={item} settings={settings} locale={locale} className="mt-1" />
          {categoryName ? <div className={cn("mt-1 text-[11px]", muted)}>{categoryName}</div> : null}
          {customizable && !unavailable ? (
            <div className={cn("mt-1 text-[11px]", muted)}>خصص الصنف قبل الإضافة</div>
          ) : null}
        </div>
        <div className="mt-3 flex shrink-0 justify-end">{action}</div>
      </div>
    </div>
  );
}
