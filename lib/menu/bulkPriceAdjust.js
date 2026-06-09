import { readCompareAtPrice, readItemPrice } from "./itemPricing";

function roundMenuPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n / 250) * 250;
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
    return roundMenuPrice(Math.max(0, price - value));
  }

  const cappedPercent = Math.min(100, value);
  return roundMenuPrice(Math.max(0, price * (1 - cappedPercent / 100)));
}

/**
 * Apply a customer-visible sale by lowering price and storing compare-at.
 * @param {object} item
 * @param {{ mode: "percent"|"fixed", value: number }} adjustment
 */
export function applyItemSaleDiscount(item, adjustment) {
  const currentPrice = readItemPrice(item);
  const existingCompare = readCompareAtPrice(item);
  const referencePrice = existingCompare && existingCompare > currentPrice ? existingCompare : currentPrice;
  const nextPrice = applyPriceDiscount(currentPrice, adjustment);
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
