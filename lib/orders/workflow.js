import { normalizeMenuSettings } from "../menuSettings";
import { normalizeOrderStatus } from "./normalizeOrder";
import { isDeliveryFulfillment } from "./formatOrderMeta";

export const ORDER_STATUSES = /** @type {const} */ ([
  "submitted",
  "payment_pending",
  "paid",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
]);

export const PAYMENT_TIMING = {
  BEFORE_KITCHEN: "before_kitchen",
  AFTER_READY: "after_ready",
};

export const FILTER_TABS = /** @type {const} */ ([
  { id: "all" },
  { id: "new" },
  { id: "kitchen" },
  { id: "delivery" },
  { id: "done" },
  { id: "cancelled" },
]);

export const STATUS_RANK = {
  submitted: 0,
  payment_pending: 1,
  paid: 2,
  preparing: 3,
  ready: 4,
  out_for_delivery: 5,
  completed: 6,
  cancelled: 7,
};

const CANCELLABLE = new Set(["submitted", "payment_pending", "paid", "preparing", "ready"]);

export function getPaymentTiming(menuSettings) {
  const settings = menuSettings && typeof menuSettings === "object" ? menuSettings : {};
  const normalized = normalizeMenuSettings(settings);
  return normalized.order_payment_timing === PAYMENT_TIMING.AFTER_READY
    ? PAYMENT_TIMING.AFTER_READY
    : PAYMENT_TIMING.BEFORE_KITCHEN;
}

export function isDeliveryOrder(order) {
  return isDeliveryFulfillment(order?.fulfillment_type);
}

function buildTransitionMap(paymentTiming, isDelivery) {
  if (paymentTiming === PAYMENT_TIMING.BEFORE_KITCHEN) {
    return {
      submitted: ["payment_pending", "paid", "cancelled"],
      payment_pending: ["paid", "cancelled"],
      paid: ["preparing", "cancelled"],
      preparing: ["ready", "cancelled"],
      ready: isDelivery ? ["out_for_delivery", "completed", "cancelled"] : ["completed", "cancelled"],
      out_for_delivery: ["completed"],
      completed: [],
      cancelled: [],
    };
  }

  return {
    submitted: ["preparing", "cancelled"],
    preparing: ["ready", "cancelled"],
    ready: isDelivery
      ? ["payment_pending", "out_for_delivery", "cancelled"]
      : ["payment_pending", "completed", "cancelled"],
    payment_pending: ["paid", "cancelled"],
    paid: isDelivery ? ["out_for_delivery", "completed"] : ["completed"],
    out_for_delivery: ["completed"],
    completed: [],
    cancelled: [],
  };
}

export function getWorkflowContext(order, menuSettings) {
  const paymentTiming = getPaymentTiming(menuSettings);
  const delivery = isDeliveryOrder(order);
  const transitions = buildTransitionMap(paymentTiming, delivery);
  return { paymentTiming, delivery, transitions };
}

export function canTransition(order, fromStatus, toStatus, menuSettings) {
  const from = normalizeOrderStatus(fromStatus);
  const to = normalizeOrderStatus(toStatus);
  const { transitions } = getWorkflowContext(order, menuSettings);
  return Boolean(transitions[from]?.includes(to));
}

export function getAllowedTransitions(order, menuSettings) {
  const status = normalizeOrderStatus(order?.status);
  const { transitions } = getWorkflowContext(order, menuSettings);
  return transitions[status] ?? [];
}

const PRIMARY_PRIORITY = {
  submitted: ["payment_pending", "preparing", "paid"],
  payment_pending: ["paid"],
  paid: ["preparing", "out_for_delivery", "completed"],
  preparing: ["ready"],
  ready: ["payment_pending", "out_for_delivery", "completed"],
  out_for_delivery: ["completed"],
};

export function getPrimaryAction(order, menuSettings) {
  const status = normalizeOrderStatus(order?.status);
  const allowed = getAllowedTransitions(order, menuSettings);
  const priority = PRIMARY_PRIORITY[status] ?? [];
  for (const candidate of priority) {
    if (allowed.includes(candidate)) {
      return {
        status: candidate,
        i18nKey: actionI18nKey(candidate),
      };
    }
  }
  return null;
}

function actionI18nKey(status) {
  if (status === "submitted") return "orders.action.accept";
  if (status === "payment_pending") return "orders.action.confirm_payment";
  return `orders.action.${status}`;
}

export function getNextStepHint(order, menuSettings) {
  const primary = getPrimaryAction(order, menuSettings);
  if (!primary) return null;
  return {
    status: primary.status,
    i18nKey: "orders.nextStep",
    actionKey: primary.i18nKey,
  };
}

export function getSecondaryActions(order, menuSettings) {
  const status = normalizeOrderStatus(order?.status);
  const allowed = getAllowedTransitions(order, menuSettings);
  const primary = getPrimaryAction(order, menuSettings)?.status;
  const actions = allowed.filter(
    (next) => next !== primary && next !== "cancelled" && ORDER_STATUSES.includes(next),
  );
  const secondary = actions.map((next) => ({
    status: next,
    i18nKey: actionI18nKey(next),
  }));
  if (CANCELLABLE.has(status) && allowed.includes("cancelled")) {
    secondary.push({ status: "cancelled", i18nKey: "orders.action.cancel", danger: true });
  }
  return secondary;
}

export function orderMatchesFilter(order, filterId, menuSettings) {
  const status = normalizeOrderStatus(order?.status);
  const filter = String(filterId || "all").toLowerCase();
  const delivery = isDeliveryOrder(order);

  if (filter === "all") return true;
  if (filter === "new") {
    return status === "submitted" || status === "payment_pending";
  }
  if (filter === "kitchen") {
    return ["paid", "preparing", "ready"].includes(status);
  }
  if (filter === "delivery") {
    if (!delivery) return false;
    return status === "out_for_delivery" || status === "ready";
  }
  if (filter === "done") {
    return status === "completed";
  }
  if (filter === "cancelled") {
    return status === "cancelled";
  }
  return status === filter;
}

export function getWorkflowSteps(order, menuSettings) {
  const { paymentTiming, delivery } = getWorkflowContext(order, menuSettings);
  if (paymentTiming === PAYMENT_TIMING.BEFORE_KITCHEN) {
    const steps = ["submitted", "payment_pending", "paid", "preparing", "ready"];
    if (delivery) steps.push("out_for_delivery");
    steps.push("completed");
    return steps;
  }
  const steps = ["submitted", "preparing", "ready", "payment_pending", "paid"];
  if (delivery) steps.push("out_for_delivery");
  steps.push("completed");
  return steps;
}

export function getStepIndex(order, menuSettings) {
  const status = normalizeOrderStatus(order?.status);
  if (status === "cancelled") return -1;
  const steps = getWorkflowSteps(order, menuSettings);
  const idx = steps.indexOf(status);
  return idx >= 0 ? idx : 0;
}

export function sortOrders(orders, menuSettings, filterId = "all") {
  const filter = String(filterId || "all").toLowerCase();
  return [...orders].sort((a, b) => {
    const sa = normalizeOrderStatus(a.status);
    const sb = normalizeOrderStatus(b.status);

    if (filter === "new" || (filter === "all" && (isInboxOrder(a, menuSettings) || isInboxOrder(b, menuSettings)))) {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) return ta - tb;
    }

    const ra = STATUS_RANK[sa] ?? 99;
    const rb = STATUS_RANK[sb] ?? 99;
    if (ra !== rb) return ra - rb;
    return Number(b.id) - Number(a.id);
  });
}

export function isInboxOrder(order, menuSettings) {
  return orderMatchesFilter(order, "new", menuSettings);
}

export function requiresConfirm(nextStatus) {
  const st = normalizeOrderStatus(nextStatus);
  return st === "completed" || st === "cancelled";
}
