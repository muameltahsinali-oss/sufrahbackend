const MS_DAY = 86400000;
const RISK_DAYS = 14;

/** Subscriptions that need follow-up: bad status, ended period, or ending within 14 days. */
export function subscriptionAtRisk(row) {
  if (!row) return false;
  const st = String(row.status || "").toLowerCase();
  if (st === "past_due" || st === "unpaid" || st === "expired") return true;
  if (st === "trialing" && row.trial_ends_at) {
    const trialEnd = new Date(row.trial_ends_at);
    if (!Number.isNaN(trialEnd.getTime())) {
      const days = (trialEnd.getTime() - Date.now()) / MS_DAY;
      if (days < 0) return true;
      if (days <= RISK_DAYS) return true;
    }
  }
  if (row.current_period_end) {
    const end = new Date(row.current_period_end);
    if (Number.isNaN(end.getTime())) return false;
    const days = (end.getTime() - Date.now()) / MS_DAY;
    if (days < 0) return true;
    if (days <= RISK_DAYS) return true;
  }
  return false;
}
