/** Pipeline statuses — must match backend SalesLead::STATUSES order. */
export const SALES_LEAD_STATUSES = [
  "new",
  "contacted",
  "visit_scheduled",
  "demo_done",
  "won",
  "lost",
];

/** @type {Record<string, string[]>} */
const TRANSITIONS = {
  new: ["contacted", "lost"],
  contacted: ["visit_scheduled", "lost"],
  visit_scheduled: ["demo_done", "lost"],
  demo_done: ["won", "lost"],
  won: [],
  lost: ["new"],
};

/**
 * @param {string} from
 * @param {{ isManager?: boolean }} [opts]
 * @returns {string[]}
 */
export function allowedNextStatuses(from, { isManager = false } = {}) {
  const next = TRANSITIONS[from] ?? [];
  if (from === "lost" && !isManager) return [];
  return next;
}

/**
 * Statuses shown in the per-lead dropdown (current + legal next steps).
 * @param {{ status?: string }} lead
 * @param {{ isManager?: boolean }} [opts]
 */
export function statusOptionsForLead(lead, { isManager = false } = {}) {
  const current = String(lead?.status || "new");
  const allowed = allowedNextStatuses(current, { isManager });
  return [current, ...allowed.filter((s) => s !== current)];
}

/**
 * @param {string} from
 * @param {string} to
 * @param {{ isManager?: boolean }} [opts]
 */
export function canTransitionLeadStatus(from, to, { isManager = false } = {}) {
  if (from === to) return true;
  return allowedNextStatuses(from, { isManager }).includes(to);
}

/**
 * @param {unknown} err
 * @param {(key: string, vars?: Record<string, string>) => string} t
 */
export function formatLeadCrmError(err, t) {
  const code = err?.payload?.code;
  const from = err?.payload?.from_status;
  const to = err?.payload?.to_status;

  if (code === "INVALID_TRANSITION") {
    return t("sales.lead.error.invalidTransition");
  }
  if (code === "LOST_REASON_REQUIRED") {
    return t("sales.lead.error.lostReasonRequired");
  }
  if (typeof err?.message === "string" && err.message.trim()) {
    if (/Invalid transition from/i.test(err.message)) {
      return t("sales.lead.error.invalidTransition");
    }
    return err.message.trim();
  }
  return t("sales.error.save");
}
