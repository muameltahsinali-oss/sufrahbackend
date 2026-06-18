/**
 * Run: node lib/menu/__tests__/bulkPriceAdjust.test.js
 */

import { applyItemSaleDiscount, applyPriceDiscount } from "../bulkPriceAdjust.js";
import { getSaleDiscountPercent } from "../itemPricing.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

function salePercent(item) {
  return getSaleDiscountPercent(item);
}

// 20% on 10,000 IQD
{
  const item = { price: 10000, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 20 });
  assert(next.price === 8000, "20% of 10000 → price 8000");
  assert(next.compareAtPrice === 10000, "compare-at stays 10000");
  assert(salePercent({ ...item, ...next }) === 20, "displayed discount is 20%");
}

// 20% on 500 IQD — must not round to zero (was showing 100% off)
{
  const item = { price: 500, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 20 });
  assert(next.price > 0, "20% of 500 keeps a positive sale price");
  assert(next.compareAtPrice === 500, "compare-at is original 500");
  assert(salePercent({ ...item, ...next }) !== 100, "20% of 500 must not display as 100%");
}

// Percent discount applies to current sale price (stacking), not only original
{
  const item = { price: 5000, compareAtPrice: 10000 };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 20 });
  assert(next.price === 4000, "20% off current 5000 → 4000");
  assert(next.compareAtPrice === 10000, "compare-at remains original");
}

// Heal broken state: price 0 with compare-at set
{
  const item = { price: 0, compareAtPrice: 10000 };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 20 });
  assert(next.price === 8000, "20% heals price 0 using compare-at reference");
  assert(next.compareAtPrice === 10000, "compare-at preserved");
  assert(salePercent({ ...item, ...next }) === 20, "healed item shows 20%");
}

// 100% discount is intentional free item
{
  const item = { price: 5000, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 100 });
  assert(next.price === 0, "100% discount makes item free");
  assert(next.compareAtPrice === 5000, "compare-at stores original");
  assert(salePercent({ ...item, ...next }) === 100, "100% discount displays correctly");
}

// Fixed discount subtracts from current price
{
  const item = { price: 5000, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "fixed", value: 1000 });
  assert(next.price === 4000, "fixed 1000 off 5000 → 4000");
  assert(next.compareAtPrice === 5000, "compare-at is pre-discount price");
}

for (const price of [500, 750, 1000, 1500, 3000, 10000]) {
  for (const value of [10, 15, 20, 25, 30, 40, 50]) {
    const next = applyPriceDiscount(price, { mode: "percent", value });
    assert(next < price, `${value}% of ${price} must reduce price`);
    assert(next > 0, `${value}% of ${price} must not zero out price`);
  }
}

if (process.exitCode) {
  console.error("\nSome bulk price adjust tests failed.");
  process.exit(1);
}
console.log("\nAll bulk price adjust tests passed.");
