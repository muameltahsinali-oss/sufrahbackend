/** Order status machine for dashboard actions (align with API). */

export const ORDER_STATUSES = /** @type {const} */ ([
  "pending",
  "accepted",
  "preparing",
  "done",
  "cancelled",
]);

/**
 * Which status transitions the UI may request via PUT .../status
 * @type {Record<string, string[]>}
 */
export const ALLOWED_TRANSITIONS = {
  pending: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["done"],
  done: [],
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
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "active", label: "In progress" },
  { id: "done", label: "Done" },
  { id: "cancelled", label: "Cancelled" },
];

/**
 * @param {string} orderStatus
 * @param {string} filterId
 */
export function orderMatchesFilter(orderStatus, filterId) {
  const s = String(orderStatus || "").toLowerCase();
  const f = String(filterId || "all").toLowerCase();
  if (f === "all") return true;
  if (f === "active") return s === "accepted" || s === "preparing";
  return s === f;
}
