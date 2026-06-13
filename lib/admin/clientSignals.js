/**
 * Derived UX signals for admin client detail (no extra API).
 */

export function getLastPayment(payments) {
  if (!Array.isArray(payments) || !payments.length) return null;
  const sorted = [...payments].sort((a, b) => {
    const ta = a?.paid_at ? new Date(a.paid_at).getTime() : 0;
    const tb = b?.paid_at ? new Date(b.paid_at).getTime() : 0;
    return tb - ta;
  });
  return sorted[0] ?? null;
}

/**
 * @returns {{ type: string; severity: 'danger'|'warning'|'info'; messageKey: string; messageParams?: object }[]}
 */
export function buildClientWarningFlags({ client, subscription, payments }) {
  const flags = [];
  if (client?.suspended_at) {
    flags.push({
      type: "suspended",
      severity: "warning",
      messageKey: "admin.client.warn.suspended",
      messageParams: {},
    });
  }

  const subSt = String(subscription?.status || "").toLowerCase();
  if (subSt === "expired") {
    flags.push({
      type: "sub_expired",
      severity: "danger",
      messageKey: "admin.client.warn.subExpired",
      messageParams: {},
    });
  }

  const periodEnd = subscription?.current_period_end ? new Date(subscription.current_period_end) : null;
  const now = new Date();
  if (periodEnd && !Number.isNaN(periodEnd.getTime())) {
    if (periodEnd < now) {
      flags.push({
        type: "sub_expired",
        severity: "danger",
        messageKey: "admin.client.warn.subExpired",
        messageParams: { date: periodEnd.toLocaleDateString() },
      });
    } else {
      const days = (periodEnd - now) / 86400000;
      if (days <= 14) {
        flags.push({
          type: "sub_expiring",
          severity: "warning",
          messageKey: "admin.client.warn.subExpiring",
          messageParams: { days: Math.max(0, Math.ceil(days)) },
        });
      }
    }
  }

  const last = getLastPayment(payments);
  if (last && String(last.status || "").toLowerCase() === "failed") {
    flags.push({
      type: "pay_failed",
      severity: "danger",
      messageKey: "admin.client.warn.paymentFailed",
      messageParams: {},
    });
  }

  return flags;
}
