/**
 * Map raw billing / gateway API errors to user-facing copy keys or messages.
 *
 * @param {string | undefined | null} raw
 * @param {(key: string) => string} t
 */
export function formatBillingError(raw, t) {
  const message = String(raw || "").trim();
  if (!message) return t("billing.failed");

  if (
    /CLIENT-AUTH|invalid client credential|gateway authentication failed|credentials are not configured/i.test(
      message,
    )
  ) {
    return t("billing.gatewayUnavailable");
  }

  if (/online billing is not enabled/i.test(message)) {
    return t("billing.gatewayDisabled");
  }

  if (/could not start online payment/i.test(message)) {
    return t("billing.gatewayUnavailable");
  }

  return message;
}
