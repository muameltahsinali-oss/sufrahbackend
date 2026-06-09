"use client";

import { cn } from "../../../components/ui/cn";
import { formatPrice } from "../utils/formatPrice";
import { getSaleDiscountPercent, hasItemSale, readCompareAtPrice } from "../../../lib/menu/itemPricing";

export default function ItemPriceDisplay({
  item,
  settings,
  locale = "en",
  className = "",
  compareClassName = "text-xs text-zinc-400 line-through",
  priceClassName = "text-sm font-semibold",
  saleClassName = "text-sm font-semibold text-emerald-600",
  showBadge = true,
  badgeLabel,
}) {
  const onSale = hasItemSale(item);
  const compareAt = readCompareAtPrice(item);
  const discountPercent = getSaleDiscountPercent(item);

  if (!onSale) {
    return (
      <div className={cn(priceClassName, className)}>
        {formatPrice(item?.price, settings, locale)}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className={saleClassName}>{formatPrice(item?.price, settings, locale)}</span>
      <span className={compareClassName}>{formatPrice(compareAt, settings, locale)}</span>
      {showBadge && discountPercent > 0 ? (
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
          {badgeLabel ? badgeLabel.replace("{percent}", String(discountPercent)) : `-${discountPercent}%`}
        </span>
      ) : null}
    </div>
  );
}
