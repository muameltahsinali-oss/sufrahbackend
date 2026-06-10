import { api } from "../../lib/api/apiClient";

export const billingApi = {
  listPlans: () => api.get("/billing/plans"),

  createCheckout: (body) => api.post("/billing/checkout", body),

  getCheckout: (paymentId) => api.get(`/billing/checkout/${paymentId}`),

  getCheckoutByOrder: (orderId) =>
    api.get(`/billing/checkout/by-order?order_id=${encodeURIComponent(orderId)}`),
};
