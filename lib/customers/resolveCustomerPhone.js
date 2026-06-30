/**
 * Full customer phone for merchant dashboards (orders, CRM, callbacks).
 * API list responses may expose the raw value on `phone` or `id`.
 */
export function resolveMerchantCustomerPhone(customer) {
  if (!customer || typeof customer !== "object") return "";
  const raw = customer.phone ?? customer.id ?? customer.phone_masked ?? "";
  return String(raw).trim();
}
