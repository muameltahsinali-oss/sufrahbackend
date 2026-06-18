import { readCompareAtPrice, readItemPrice } from "./itemPricing.js";

const MENU_PRICE_STEP = 250;

function roundMenuPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n / MENU_PRICE_STEP) * MENU_PRICE_STEP;
}

/** Round sale prices down to menu steps; never collapse a positive price to zero unless fully free. */
function roundDiscountedMenuPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  const stepped = Math.floor(n / MENU_PRICE_STEP) * MENU_PRICE_STEP;
  if (stepped <= 0) return MENU_PRICE_STEP;
  return stepped;
}

/**
 * Apply a discount to a menu item price.
 * @param {number} currentPrice
 * @param {{ mode: "percent"|"fixed", value: number }} adjustment
 */
export function applyPriceDiscount(currentPrice, adjustment) {
  const price = Number(currentPrice);
  const value = Number(adjustment?.value);
  if (!Number.isFinite(price) || price < 0) return 0;
  if (!Number.isFinite(value) || value < 0) return roundMenuPrice(price);

  if (adjustment?.mode === "fixed") {
    return roundDiscountedMenuPrice(Math.max(0, price - value));
  }

  const cappedPercent = Math.min(100, Math.max(0, value));
  if (cappedPercent >= 100) return 0;
  return roundDiscountedMenuPrice(Math.max(0, price * (1 - cappedPercent / 100)));
}

/**
 * Apply a customer-visible sale by lowering price and storing compare-at.
 * Percent discounts apply to the original/reference price, not an already discounted price.
 * @param {object} item
 * @param {{ mode: "percent"|"fixed", value: number }} adjustment
 */
export function applyItemSaleDiscount(item, adjustment) {
  const currentPrice = readItemPrice(item);
  const existingCompare = readCompareAtPrice(item);
  const referencePrice =
    existingCompare && existingCompare > currentPrice ? existingCompare : currentPrice;

  if (!Number.isFinite(referencePrice) || referencePrice <= 0) {
    return { price: currentPrice, compareAtPrice: existingCompare };
  }

  const basisPrice =
    adjustment?.mode === "fixed"
      ? currentPrice > 0
        ? currentPrice
        : referencePrice
      : referencePrice;

  const nextPriceRaw = applyPriceDiscount(basisPrice, adjustment);
  let nextPrice = nextPriceRaw;

  const percent =
    adjustment?.mode === "percent" ? Number(adjustment?.value) : Number.NaN;
  if (
    adjustment?.mode === "percent" &&
    Number.isFinite(percent) &&
    percent > 0 &&
    percent < 100 &&
    nextPrice >= referencePrice &&
    referencePrice > MENU_PRICE_STEP
  ) {
    nextPrice = referencePrice - MENU_PRICE_STEP;
  }

  const compareAtPrice = nextPrice < referencePrice ? referencePrice : null;

  return {
    price: nextPrice,
    compareAtPrice,
  };
}

/**
 * Restore original price and remove sale display.
 * @param {object} item
 */
export function clearItemSaleDiscount(item) {
  const compareAt = readCompareAtPrice(item);
  const currentPrice = readItemPrice(item);
  if (compareAt && compareAt > currentPrice) {
    return { price: compareAt, compareAtPrice: null };
  }
  return { price: currentPrice, compareAtPrice: null };
}
