import { readCompareAtPrice, readItemPrice } from "./itemPricing.js";

const MENU_PRICE_STEP = 250;

function roundMenuPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n / MENU_PRICE_STEP) * MENU_PRICE_STEP;
}

/**
 * Apply a discount to a menu item price.
 * @param {number} currentPrice
 * @param {{ mode: "percent"|"fixed", value: number }} adjustment
 */
export function applyPriceDiscount(currentPrice, adjustment) {
  const price = Number(currentPrice);
  const value = Number(adjustment?.value);
  if (!Number.isFinite(price) || price <= 0) return 0;
  if (!Number.isFinite(value) || value < 0) return roundMenuPrice(price);

  if (adjustment?.mode === "fixed") {
    return roundMenuPrice(Math.max(0, price - value));
  }

  const cappedPercent = Math.min(100, Math.max(0, value));
  if (cappedPercent >= 100) return 0;

  const raw = price * (1 - cappedPercent / 100);
  let next = roundMenuPrice(raw);

  // Rounding to 250 IQD steps must not wipe a partial discount (was showing 100% off).
  if (next === 0 && cappedPercent < 100) {
    next = Math.floor(raw / MENU_PRICE_STEP) * MENU_PRICE_STEP;
  }

  // If rounding bounced back to the full price, step down once.
  if (next >= price && cappedPercent > 0) {
    next = Math.floor(raw / MENU_PRICE_STEP) * MENU_PRICE_STEP;
    if (next >= price && price > MENU_PRICE_STEP) {
      next = price - MENU_PRICE_STEP;
    }
  }

  return Math.max(0, next);
}

/**
 * Apply a customer-visible sale by lowering price and storing compare-at.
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
      : currentPrice > 0
        ? currentPrice
        : referencePrice;

  const nextPrice = applyPriceDiscount(basisPrice, adjustment);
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
