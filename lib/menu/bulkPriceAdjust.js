import { readCompareAtPrice, readItemPrice } from "./itemPricing.js";

export const MENU_PRICE_STEP = 250;

function roundMenuPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n / MENU_PRICE_STEP) * MENU_PRICE_STEP;
}

function computePercentSalePrice(listPrice, percent) {
  const ref = Number(listPrice);
  const pct = Math.min(100, Math.max(0, Number(percent)));
  if (!Number.isFinite(ref) || ref <= 0) return 0;
  if (pct >= 100) return 0;

  const raw = ref * (1 - pct / 100);
  let next = roundMenuPrice(raw);

  if (next <= 0 || next >= ref) {
    next = Math.floor(raw / MENU_PRICE_STEP) * MENU_PRICE_STEP;
  }

  if (next <= 0 && ref > MENU_PRICE_STEP) {
    next = ref - MENU_PRICE_STEP;
  }

  if (next <= 0 || next >= ref) {
    return ref;
  }

  return next;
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
    const raw = Math.max(0, price - value);
    let next = roundMenuPrice(raw);
    if (next >= price && raw < price) {
      next = Math.floor(raw / MENU_PRICE_STEP) * MENU_PRICE_STEP;
      if (next <= 0 || next >= price) {
        return raw > 0 ? raw : 0;
      }
    }
    return next;
  }

  return computePercentSalePrice(price, value);
}

/**
 * Resolve the list/original price used for sale math.
 * @param {object} item
 */
export function resolveListPrice(item) {
  const currentPrice = readItemPrice(item);
  const existingCompare = readCompareAtPrice(item);

  if (existingCompare && existingCompare > currentPrice) {
    return existingCompare;
  }

  if (currentPrice > 0) {
    return currentPrice;
  }

  return existingCompare || 0;
}

/**
 * Apply a customer-visible sale by lowering price and storing compare-at.
 * Percent discounts apply to the list/original price (compare-at or current).
 * @param {object} item
 * @param {{ mode: "percent"|"fixed", value: number }} adjustment
 */
export function applyItemSaleDiscount(item, adjustment) {
  const currentPrice = readItemPrice(item);
  const existingCompare = readCompareAtPrice(item);
  const listPrice = resolveListPrice(item);

  if (!Number.isFinite(listPrice) || listPrice <= 0) {
    return { price: currentPrice, compareAtPrice: existingCompare };
  }

  const pct = adjustment?.mode === "percent" ? Number(adjustment?.value) : Number.NaN;

  let nextPrice;
  if (adjustment?.mode === "fixed") {
    const basis = currentPrice > 0 ? currentPrice : listPrice;
    nextPrice = applyPriceDiscount(basis, adjustment);
  } else {
    nextPrice = computePercentSalePrice(listPrice, pct);
  }

  if (Number.isFinite(pct) && pct > 0 && pct < 100 && nextPrice <= 0) {
    return { price: currentPrice, compareAtPrice: existingCompare };
  }

  const compareAtPrice = nextPrice < listPrice ? listPrice : null;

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
  if (compareAt && (compareAt > currentPrice || currentPrice === 0)) {
    return { price: compareAt, compareAtPrice: null };
  }
  return { price: currentPrice, compareAtPrice: null };
}
