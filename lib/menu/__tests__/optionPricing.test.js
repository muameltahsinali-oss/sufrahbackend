/**
 * Run: node lib/menu/__tests__/optionPricing.test.js
 */

import { computeUnitPrice, getGroupPricingMode, formatOptionPriceDisplay } from "../optionPricing.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

{
  const groups = [
    { id: 1, kind: "option", pricing_mode: "variant", options: [] },
    { id: 2, kind: "option", pricing_mode: "addon", options: [] },
  ];
  const selected = [
    { id: 10, group_id: 1, price_delta: 15000 },
    { id: 20, group_id: 2, price_delta: 2000 },
  ];
  const unit = computeUnitPrice({ basePrice: 10000, optionGroups: groups, selectedOptions: selected });
  assert(unit === 17000, "variant replaces base and add-ons stack");
}

{
  const groups = [{ id: 1, kind: "option", options: [] }];
  const selected = [{ id: 10, group_id: 1, price_delta: 500 }];
  const unit = computeUnitPrice({ basePrice: 10000, optionGroups: groups, selectedOptions: selected });
  assert(unit === 10500, "legacy groups without pricing_mode stay additive");
}

{
  const label = formatOptionPriceDisplay({
    option: { price_delta: 12000 },
    group: { pricing_mode: "variant" },
    formatFn: (n) => `${n} IQD`,
  });
  assert(label === "12000 IQD", "variant shows absolute price");
}

if (!process.exitCode) {
  console.log("\nAll option pricing tests passed.");
}
