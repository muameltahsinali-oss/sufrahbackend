/**
 * Run: node lib/menu/__tests__/bulkPriceAdjust.test.js
 */

import { applyItemSaleDiscount, applyPriceDiscount, clearItemSaleDiscount } from "../bulkPriceAdjust.js";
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

// 45% on 15,000 IQD (matches user report)
{
  const item = { price: 15000, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 45 });
  assert(next.price === 8250, "45% of 15000 → price 8250");
  assert(next.compareAtPrice === 15000, "compare-at stays 15000");
  assert(salePercent({ ...item, ...next }) === 45, "displayed discount is 45%");
}

// Heal broken sale: price 0 with compare-at
{
  const item = { price: 0, compareAtPrice: 15000 };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 45 });
  assert(next.price === 8250, "45% heals price 0 using compare-at");
  assert(next.compareAtPrice === 15000, "compare-at preserved");
  assert(salePercent({ ...item, ...next }) === 45, "healed item shows 45%");
}

// 45% always uses list price, not stacked sale price
{
  const item = { price: 8250, compareAtPrice: 15000 };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 45 });
  assert(next.price === 8250, "45% off list 15000 stays 8250 when already discounted");
  assert(next.compareAtPrice === 15000, "compare-at remains original");
}

// 20% on 10,000 IQD
{
  const item = { price: 10000, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 20 });
  assert(next.price === 8000, "20% of 10000 → price 8000");
  assert(next.compareAtPrice === 10000, "compare-at stays 10000");
  assert(salePercent({ ...item, ...next }) === 20, "displayed discount is 20%");
}

// Partial discount must not become free
{
  const item = { price: 500, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 20 });
  assert(next.price > 0, "20% of 500 keeps a positive sale price");
  assert(next.compareAtPrice === 500, "compare-at is original 500");
  assert(salePercent({ ...item, ...next }) !== 100, "20% of 500 must not display as 100%");
}

// Tiny prices must not become free on partial discount
{
  const item = { price: 15, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 45 });
  assert(next.price === 15, "45% on tiny price leaves item unchanged");
  assert(next.compareAtPrice === null, "no fake sale on tiny price");
}

// 100% discount is intentional free item
{
  const item = { price: 5000, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "percent", value: 100 });
  assert(next.price === 0, "100% discount makes item free");
  assert(next.compareAtPrice === 5000, "compare-at stores original");
  assert(salePercent({ ...item, ...next }) === 100, "100% discount displays correctly");
}

// clear restores price from compare-at when sale price is zero
{
  const item = { price: 0, compareAtPrice: 15000 };
  const next = clearItemSaleDiscount(item);
  assert(next.price === 15000, "clear restores list price from compare-at");
  assert(next.compareAtPrice === null, "clear removes compare-at");
}

// Fixed discount subtracts from current price
{
  const item = { price: 5000, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "fixed", value: 1000 });
  assert(next.price === 4000, "fixed 1000 off 5000 → 4000");
  assert(next.compareAtPrice === 5000, "compare-at is pre-discount price");
}

// Fixed discount on minimum-step price must not snap back to unchanged
{
  const item = { price: 250, compareAtPrice: null };
  const next = applyItemSaleDiscount(item, { mode: "fixed", value: 16 });
  assert(next.price === 234, "fixed 16 off 250 → 234");
  assert(next.compareAtPrice === 250, "compare-at is pre-discount price");
}

// Fixed 100 off 5000 lands on stepped sale price
{
  const next = applyPriceDiscount(5000, { mode: "fixed", value: 100 });
  assert(next === 4750, "fixed 100 off 5000 → 4750");
}

for (const price of [500, 750, 1000, 1500, 3000, 10000, 15000]) {
  for (const value of [10, 15, 20, 25, 30, 40, 45, 50]) {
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
