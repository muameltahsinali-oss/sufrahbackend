export function readCompareAtPrice(item) {
  const value = Number(item?.compareAtPrice ?? item?.compare_at_price);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function readItemPrice(item) {
  const value = Number(item?.price);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function hasItemSale(item) {
  const compareAt = readCompareAtPrice(item);
  const price = readItemPrice(item);
  return compareAt !== null && compareAt > price;
}

export function getSaleDiscountPercent(item) {
  if (!hasItemSale(item)) return 0;
  const compareAt = readCompareAtPrice(item);
  const price = readItemPrice(item);
  if (!compareAt || compareAt <= 0) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

/** Item stuck at 0 IQD while compare-at is set (bad bulk discount state). */
export function isBrokenSaleItem(item) {
  const price = readItemPrice(item);
  const compareAt = readCompareAtPrice(item);
  return price === 0 && compareAt !== null && compareAt > 0;
}

export function hasDiscountState(item) {
  return hasItemSale(item) || isBrokenSaleItem(item) || readCompareAtPrice(item) !== null;
}

/** Price collapsed to menu step with no compare-at left to restore. */
export function isCollapsedMenuPrice(item, step = 250) {
  const price = readItemPrice(item);
  const compareAt = readCompareAtPrice(item);
  return compareAt === null && price > 0 && price <= step;
}
