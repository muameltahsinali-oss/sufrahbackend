/** Order status machine for dashboard actions (align with API). */

export const ORDER_STATUSES = /** @type {const} */ ([
  "submitted",
  "payment_pending",
  "paid",
  "preparing",
  "ready",
  "completed",
  "cancelled",
]);

/**
 * Which status transitions the UI may request via PUT .../status
 * @type {Record<string, string[]>}
 */
export const ALLOWED_TRANSITIONS = {
  submitted: ["payment_pending", "paid", "cancelled"],
  payment_pending: ["paid", "cancelled"],
  paid: ["preparing", "ready", "cancelled"],
  preparing: ["ready", "completed"],
  ready: ["completed"],
  completed: [],
  cancelled: [],
};

/**
 * @param {string} from
 * @param {string} to
 */
export function canTransition(from, to) {
  const f = String(from || "").toLowerCase();
  const t = String(to || "").toLowerCase();
  return Boolean(ALLOWED_TRANSITIONS[f]?.includes(t));
}

/**
 * Human labels for filters
 */
export const FILTER_TABS = [
  { id: "all", label: "الكل" },
  { id: "new", label: "جديد" },
  { id: "active", label: "قيد التنفيذ" },
  { id: "done", label: "مكتمل/ملغي" },
];

/**
 * @param {string} orderStatus
 * @param {string} filterId
 */
export function orderMatchesFilter(orderStatus, filterId) {
  const s = String(orderStatus || "").toLowerCase();
  const f = String(filterId || "all").toLowerCase();
  if (f === "all") return true;
  if (f === "new") return s === "submitted" || s === "payment_pending";
  if (f === "active") return s === "paid" || s === "preparing" || s === "ready";
  if (f === "done") return s === "completed" || s === "cancelled";
  return s === f;
}
