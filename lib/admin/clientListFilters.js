const MS_DAY = 86400000;

/** Client rows that need attention: suspended, billing risk, expiring, or expired window on record. */
export function clientNeedsAttention(row) {
  if (!row) return false;
  if (String(row.status || "").toLowerCase() === "suspended") return true;
  const subSt = String(row.subscription_status || "").toLowerCase();
  if (subSt === "past_due" || subSt === "unpaid" || subSt === "expired") return true;
  if (subSt === "trialing" && row.trial_ends_at) {
    const trialEnd = new Date(row.trial_ends_at);
    if (!Number.isNaN(trialEnd.getTime())) {
      const days = (trialEnd.getTime() - Date.now()) / MS_DAY;
      if (days < 0) return true;
      if (days <= 14) return true;
    }
  }
  if (row.expiry_date) {
    const end = new Date(row.expiry_date);
    if (Number.isNaN(end.getTime())) return false;
    const days = (end.getTime() - Date.now()) / MS_DAY;
    if (days < 0) return true;
    if (days <= 14) return true;
  }
  return false;
}

export function isNewClientRow(row, withinDays = 7) {
  if (!row?.created_at) return false;
  const c = new Date(row.created_at);
  if (Number.isNaN(c.getTime())) return false;
  return (Date.now() - c.getTime()) / MS_DAY <= withinDays;
}
