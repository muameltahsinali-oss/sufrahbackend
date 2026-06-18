/**
 * Run: node lib/menu/__tests__/deliveryZones.test.js
 */

import {
  normalizeDeliverySettings,
  isNeighborhoodCovered,
  resolveDeliveryPricing,
  validateDeliveryConfiguration,
} from "../deliveryZones.js";
import { computeOrderPricing, isPricingPlaceable } from "../orderPricing.js";

function assert(cond, msg) {
  if (!cond) {
    console.error(`✗ ${msg}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${msg}`);
  }
}

const baseSettings = {
  delivery: {
    enabled: true,
    governorateIds: ["baghdad"],
    defaultPricing: { feeType: "fixed", baseFee: 2000 },
    zones: [
      {
        id: "zone_01",
        governorateId: "baghdad",
        neighborhoodId: "baghdad-mansour",
        active: true,
        pricing: { feeType: "fixed", baseFee: 3000, minOrder: 10000, freeDeliveryThreshold: 25000 },
      },
    ],
  },
};

{
  const covered = isNeighborhoodCovered(baseSettings, {
    governorateId: "baghdad",
    neighborhoodId: "baghdad-mansour",
  });
  assert(covered.covered === true, "zone whitelist covers mansour");
}

{
  const covered = isNeighborhoodCovered(baseSettings, {
    governorateId: "baghdad",
    neighborhoodId: "baghdad-karrada",
  });
  assert(covered.covered === false, "karrada not in whitelist");
}

{
  const deliverAll = normalizeDeliverySettings({
    enabled: true,
    governorateIds: ["baghdad"],
    zones: [],
    defaultPricing: { baseFee: 1500 },
  });
  const covered = isNeighborhoodCovered({ delivery: deliverAll }, {
    governorateId: "baghdad",
    neighborhoodId: "baghdad-jadriya",
  });
  assert(covered.covered === true && covered.mode === "all", "deliver-all covers jadriya");
}

{
  const resolved = resolveDeliveryPricing(baseSettings, {
    governorateId: "baghdad",
    neighborhoodId: "baghdad-mansour",
    subtotal: 15000,
  });
  assert(resolved.deliveryFee === 3000, "zone base fee 3000");
  assert(resolved.error === null, "no pricing error");
}

{
  const resolved = resolveDeliveryPricing(baseSettings, {
    governorateId: "baghdad",
    neighborhoodId: "baghdad-mansour",
    subtotal: 26000,
  });
  assert(resolved.deliveryFee === 0 && resolved.freeDeliveryApplied === true, "free delivery over threshold");
}

{
  const resolved = resolveDeliveryPricing(baseSettings, {
    governorateId: "baghdad",
    neighborhoodId: "baghdad-mansour",
    subtotal: 8000,
  });
  assert(resolved.error === "min_order_not_met", "min order blocks");
}

{
  const pricing = computeOrderPricing({
    cartLines: [{ unitPrice: 15000, quantity: 1 }],
    fulfillmentType: "delivery",
    deliverySettings: baseSettings.delivery,
    governorateId: "baghdad",
    neighborhoodId: "baghdad-mansour",
  });
  assert(pricing.subtotal === 15000 && pricing.deliveryFee === 3000 && pricing.total === 18000, "order pricing total");
  assert(isPricingPlaceable(pricing) === true, "pricing placeable");
}

{
  const diag = validateDeliveryConfiguration(baseSettings, "ar");
  assert(diag.findings.length >= 0, "delivery diagnostics runs");
}

if (!process.exitCode) {
  console.log("\nAll delivery zone tests passed.");
}
