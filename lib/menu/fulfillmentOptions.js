import { modeAllowsOrders } from "../menuOperatingStatus";
import { isDeliveryEnabled } from "./deliveryZones";
import {
  apiTypeToFulfillmentMethod,
  fulfillmentMethodToApiType,
  normalizeFulfillmentMethods,
} from "./fulfillmentMethods";

export {
  FULFILLMENT_METHOD_IDS,
  FULFILLMENT_TO_API_TYPE,
  API_TYPE_TO_FULFILLMENT,
  FULFILLMENT_I18N_KEYS,
  normalizeFulfillmentMethods,
  fulfillmentMethodToApiType,
  apiTypeToFulfillmentMethod,
} from "./fulfillmentMethods";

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
