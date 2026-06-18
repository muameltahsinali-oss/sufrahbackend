import { resolveDeliveryPricing } from "./deliveryZones.js";

function sumCartSubtotal(cartLines) {
  if (!Array.isArray(cartLines)) return 0;
  return cartLines.reduce((sum, line) => {
    const unit = Number(line?.unitPrice ?? line?.price ?? 0);
    const qty = Number(line?.quantity ?? 1);
    return sum + unit * qty;
  }, 0);
}

export function computeOrderPricing({
  cartLines = [],
  fulfillmentType = "counter_pickup",
  deliverySettings = null,
  governorateId = null,
  neighborhoodId = null,
  discount = 0,
  tax = 0,
} = {}) {
  const subtotal = sumCartSubtotal(cartLines);
  const discountAmount = Math.max(0, Number(discount) || 0);
  const taxAmount = Math.max(0, Number(tax) || 0);

  let deliveryFee = 0;
  let meta = {
    freeDeliveryApplied: false,
    minOrderMet: true,
    deliveryError: null,
    fulfillmentType,
  };

  if (fulfillmentType === "delivery" && deliverySettings) {
    const resolved = resolveDeliveryPricing(deliverySettings, {
      governorateId,
      neighborhoodId,
      subtotal,
    });
    deliveryFee = resolved.deliveryFee;
    meta = {
      ...meta,
      freeDeliveryApplied: resolved.freeDeliveryApplied,
      minOrderMet: resolved.minOrderMet,
      deliveryError: resolved.error,
    };
  }

  const total = Math.max(0, subtotal - discountAmount + taxAmount + deliveryFee);

  return {
    subtotal,
    discount: discountAmount,
    tax: taxAmount,
    deliveryFee,
    total,
    meta,
  };
}

export function isPricingPlaceable(pricing) {
  if (!pricing) return false;
  if (pricing.meta?.deliveryError === "outside_delivery_zone") return false;
  if (pricing.meta?.deliveryError === "min_order_not_met") return false;
  return true;
}
