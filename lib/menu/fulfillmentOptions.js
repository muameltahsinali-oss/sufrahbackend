import { modeAllowsOrders } from "../menuOperatingStatus";
import { isDeliveryEnabled } from "./deliveryZones";

/** Settings keys → API fulfillment_type values */
export const FULFILLMENT_METHOD_IDS = ["counter_pickup", "delivery", "table_service"];

export const FULFILLMENT_TO_API_TYPE = {
  counter_pickup: "counter_pickup",
  delivery: "delivery",
  table_service: "table_delivery",
};

export const API_TYPE_TO_FULFILLMENT = {
  counter_pickup: "counter_pickup",
  takeaway: "counter_pickup",
  delivery: "delivery",
  table_delivery: "table_service",
  dine_in: "table_service",
};

const DEFAULT_FULFILLMENT_METHODS = {
  counter_pickup: true,
  delivery: false,
  table_service: false,
};

function asBool(value, fallback) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return Boolean(value);
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(normalized)) return true;
    if (["false", "0", "no", "off"].includes(normalized)) return false;
  }
  return fallback;
}

export function normalizeFulfillmentMethods(raw, { deliveryEnabled = false } = {}) {
  const input = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const hasStored = Object.keys(input).length > 0;

  return {
    counter_pickup: hasStored
      ? asBool(input.counter_pickup, true)
      : DEFAULT_FULFILLMENT_METHODS.counter_pickup,
    delivery: hasStored ? asBool(input.delivery, false) : Boolean(deliveryEnabled),
    table_service: hasStored ? asBool(input.table_service, false) : false,
  };
}

export function fulfillmentMethodToApiType(methodId) {
  return FULFILLMENT_TO_API_TYPE[methodId] || "counter_pickup";
}

export function apiTypeToFulfillmentMethod(apiType) {
  const key = String(apiType || "").toLowerCase();
  return API_TYPE_TO_FULFILLMENT[key] || "counter_pickup";
}

/**
 * Resolve which fulfillment methods guests can choose at checkout.
 */
export function resolveGuestFulfillmentOptions({ menu, menuSettings }) {
  const settings = menuSettings && typeof menuSettings === "object" ? menuSettings : {};
  const deliveryOn = isDeliveryEnabled(settings);
  const methodsConfig = normalizeFulfillmentMethods(settings.fulfillment_methods, {
    deliveryEnabled: deliveryOn,
  });

  const methods = [];

  if (modeAllowsOrders(menu) && methodsConfig.counter_pickup) {
    methods.push("counter_pickup");
  }
  if (modeAllowsOrders(menu) && methodsConfig.delivery && deliveryOn) {
    methods.push("delivery");
  }
  if (modeAllowsOrders(menu) && methodsConfig.table_service) {
    methods.push("table_service");
  }

  if (methods.length === 0 && modeAllowsOrders(menu)) {
    methods.push("counter_pickup");
  }

  const defaultMethod = methods[0] || "counter_pickup";

  return {
    methods,
    defaultMethod,
    defaultApiType: fulfillmentMethodToApiType(defaultMethod),
    methodsConfig,
    showPicker: methods.length > 1,
  };
}

export function isApiFulfillmentTypeAllowed(apiType, options) {
  const method = apiTypeToFulfillmentMethod(apiType);
  return (options?.methods ?? []).includes(method);
}

export function normalizeApiFulfillmentType(apiType, options) {
  const method = apiTypeToFulfillmentMethod(apiType);
  if ((options?.methods ?? []).includes(method)) {
    return fulfillmentMethodToApiType(method);
  }
  return options?.defaultApiType || "counter_pickup";
}

export const FULFILLMENT_I18N_KEYS = {
  counter_pickup: {
    title: "fulfillment.pickup.title",
    subtitle: "fulfillment.pickup.subtitle",
    orderLabel: "fulfillment.pickup.orderLabel",
  },
  delivery: {
    title: "fulfillment.delivery.title",
    subtitle: "fulfillment.delivery.subtitle",
    orderLabel: "fulfillment.delivery.orderLabel",
  },
  table_service: {
    title: "fulfillment.table.title",
    subtitle: "fulfillment.table.subtitle",
    orderLabel: "fulfillment.table.orderLabel",
  },
};
