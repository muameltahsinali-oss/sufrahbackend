/**
 * Menu domain — all REST calls for menus, catalog, uploads, and menu-scoped orders/analytics.
 * Built on {@link import("../../lib/api/apiClient.js").api}.
 */

import { getToken } from "../../lib/auth";
import { getActingOwnerId, getImpersonationToken } from "../../lib/actingOwner";
import { api, publicJson, uploadForm } from "../../lib/api/apiClient";

function idSeg(id) {
  return encodeURIComponent(id);
}

function qs(params) {
  if (!params || typeof params !== "object") return "";
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) {
      v.forEach((item) => u.append(`${k}[]`, String(item)));
    } else {
      u.set(k, String(v));
    }
  }
  const s = u.toString();
  return s ? `?${s}` : "";
}

export const menuApi = {
  getMe: () => api.get("/auth/me"),
  updateMe: (data) => api.patch("/auth/me", data),
  parseMenuWithAi: async (payload) => {
    const headers = { Accept: "application/json", "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const actingOwnerId = getActingOwnerId();
    if (actingOwnerId) headers["X-Safrah-Owner-Id"] = actingOwnerId;
    const impersonationToken = getImpersonationToken();
    if (impersonationToken) headers["X-Safrah-Impersonation-Token"] = impersonationToken;
    const response = await fetch("/api/ai/menu-parse", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        body && typeof body === "object" && typeof body.message === "string"
          ? body.message
          : `AI parser request failed (${response.status}).`;
      throw new Error(message);
    }
    return body;
  },
  resolveItemPlaceholderImages: async (items) => {
    const headers = { Accept: "application/json", "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch("/api/ai/item-placeholders", {
      method: "POST",
      headers,
      body: JSON.stringify({ items }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        payload && typeof payload === "object" && typeof payload.message === "string"
          ? payload.message
          : `Placeholder image search failed (${response.status}).`;
      throw new Error(message);
    }
    return Array.isArray(payload?.data) ? payload.data : [];
  },

  parseMenuPhotoWithAi: async (formData) => {
    const headers = { Accept: "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const actingOwnerId = getActingOwnerId();
    if (actingOwnerId) headers["X-Safrah-Owner-Id"] = actingOwnerId;
    const impersonationToken = getImpersonationToken();
    if (impersonationToken) headers["X-Safrah-Impersonation-Token"] = impersonationToken;
    const response = await fetch("/api/ai/menu-photo", {
      method: "POST",
      body: formData,
      headers,
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        payload && typeof payload === "object" && typeof payload.message === "string"
          ? payload.message
          : `Photo parsing failed (${response.status}).`;
      throw new Error(message);
    }
    return payload;
  },

  // —— Menus (authenticated) ——
  listMenus: () => api.get("/menus"),

  getMenu: (menuId) => api.get(`/menus/${idSeg(menuId)}`),

  createMenu: (data) => api.post("/menus", data),

  updateMenu: (menuId, data) => api.put(`/menus/${idSeg(menuId)}`, data),

  deleteMenu: (menuId) => api.delete(`/menus/${idSeg(menuId)}`),

  /** Public published menu JSON (no Bearer). */
  getPublishedMenuBySlug: (slug, mallSlug) => {
    const qs = mallSlug ? `?mall=${encodeURIComponent(mallSlug)}` : "";
    return publicJson(`/menu/${idSeg(slug)}${qs}`);
  },

  /** Top public menus by visits for landing showcase (no Bearer). */
  getShowcaseMenus: (limit = 6) =>
    publicJson(`/public/showcase/menus?limit=${encodeURIComponent(limit)}`),

  /** Curated landing showcase menus configured by platform admin. */
  getCuratedShowcaseMenus: (limit = 6) =>
    publicJson(`/public/showcase/curated?limit=${encodeURIComponent(limit)}`),

  /** Landing page section visibility (no Bearer). */
  getLandingSectionsVisibility: () => publicJson("/public/landing/sections"),

  /** Platform image library for menu editor picker. */
  listMediaLibrary: (params = {}) => api.get(`/media-library${qs(params)}`),

  pickLibraryImage: (menuId, body) => api.post(`/menus/${idSeg(menuId)}/library-pick`, body),

  /** Fetch public mall details including restaurants list. */
  getPublicMall: (slug) => publicJson(`/public/malls/${idSeg(slug)}`),

  getMallGuestOrders: (slug, phone) =>
    publicJson(`/public/malls/${idSeg(slug)}/orders?phone=${encodeURIComponent(phone)}`),

  /** Multipart: kind + file */
  uploadMenuAsset: (menuId, formData) => uploadForm(`/menus/${idSeg(menuId)}/uploads`, formData),

  // —— Categories / items ——
  getCategories: (menuId) => api.get(`/menus/${idSeg(menuId)}/categories`),

  getItems: (menuId) => api.get(`/menus/${idSeg(menuId)}/items`),

  createCategory: (menuId, body) => api.post(`/menus/${idSeg(menuId)}/categories`, body),

  updateCategory: (menuId, categoryId, body) =>
    api.put(`/menus/${idSeg(menuId)}/categories/${idSeg(categoryId)}`, body),

  deleteCategory: (menuId, categoryId) =>
    api.delete(`/menus/${idSeg(menuId)}/categories/${idSeg(categoryId)}`),

  createItem: (menuId, body) => api.post(`/menus/${idSeg(menuId)}/items`, body),

  importItemsCsv: (menuId, formData) => uploadForm(`/menus/${idSeg(menuId)}/items/import-csv`, formData),

  updateItem: (menuId, itemId, body) => api.put(`/menus/${idSeg(menuId)}/items/${idSeg(itemId)}`, body),

  deleteItem: (menuId, itemId) => api.delete(`/menus/${idSeg(menuId)}/items/${idSeg(itemId)}`),

  // —— Orders (dashboard + public checkout) ——
  getOrders: (menuId, options = {}) => {
    const since = typeof options?.since === "string" && options.since.trim() ? options.since.trim() : "";
    const qs = since ? `?since=${encodeURIComponent(since)}` : "";
    const { since: _since, ...requestOptions } = options ?? {};
    return api.get(`/menus/${idSeg(menuId)}/orders${qs}`, requestOptions);
  },

  updateOrderStatus: (menuId, orderId, body) =>
    api.put(`/menus/${idSeg(menuId)}/orders/${idSeg(orderId)}/status`, body),

  /** Guest checkout — no auth header. Supports optional idempotency key header. */
  placePublicOrder: (payload, options = {}) => {
    const { idempotencyKey, headers: existingHeaders = {}, ...restOptions } = options ?? {};
    const headers =
      typeof idempotencyKey === "string" && idempotencyKey.trim()
        ? { ...existingHeaders, "Idempotency-Key": idempotencyKey.trim() }
        : existingHeaders;
    return api.post("/orders", payload, { ...restOptions, skipAuth: true, headers });
  },

  /**
   * Public order lookup for guest tracking. Returns at least `{ id, status }`.
   * Tries menu-scoped `GET /menus/:menuId/orders/:id` first (common Laravel layout),
   * then `GET /orders/:id`. Uses whichever responds with 2xx.
   */
  getPublicOrder: async (orderId, menuId) => {
    const id = idSeg(orderId);
    const attempts = [];
    if (menuId != null && String(menuId).trim() !== "") {
      attempts.push(() => publicJson(`/menus/${idSeg(menuId)}/orders/${id}`));
    }
    attempts.push(() => publicJson(`/orders/${id}`));

    let lastErr = null;
    for (const run of attempts) {
      try {
        return await run();
      } catch (e) {
        lastErr = e;
        const st = e?.status;
        if (st === 404 || st === 405) continue;
        throw e;
      }
    }
    throw lastErr ?? new Error("Order lookup failed.");
  },

  getPublicTrackingOrder: (trackingId) => publicJson(`/public/orders/${idSeg(trackingId)}`),

  // —— Analytics ——
  getAnalytics: (menuId, days = 30) =>
    api.get(`/menus/${idSeg(menuId)}/analytics?days=${encodeURIComponent(String(days))}`),
  getAiInsights: (menuId, days = 30, locale = 'ar') =>
    api.get(`/menus/${idSeg(menuId)}/analytics/ai-insights?days=${encodeURIComponent(String(days))}&locale=${locale}`),
  postMenuEvent: (menuId, payload) => api.post(`/menus/${idSeg(menuId)}/interactions`, payload, { skipAuth: true }),
  getCustomers: (menuId) => api.get(`/menus/${idSeg(menuId)}/customers`),
  getCustomerProfile: (menuId, phone) => api.get(`/menus/${idSeg(menuId)}/customers/${encodeURIComponent(phone)}`),

  // —— Ratings (public + dashboard) ——
  // Default skipAuth: true so guest menus never send a stale owner token.
  // Dashboard passes { skipAuth: false } to load draft-menu ratings.
  submitPublicRating: (payload, options = {}) => api.post("/ratings", payload, { ...options, skipAuth: true }),
  getMenuRatings: (menuId, options = {}) => {
    const skipAuth = options?.skipAuth !== false;
    const qp = new URLSearchParams();
    if (options?.per_page) qp.set("per_page", String(options.per_page));
    if (options?.restaurant_rating) qp.set("restaurant_rating", String(options.restaurant_rating));
    if (options?.service_rating) qp.set("service_rating", String(options.service_rating));
    const query = qp.toString();
    return api.get(`/menus/${idSeg(menuId)}/ratings${query ? `?${query}` : ""}`, { skipAuth });
  },
  getMenuRatingsSummary: (menuId, options = {}) =>
    api.get(`/menus/${idSeg(menuId)}/ratings/summary`, { skipAuth: options?.skipAuth !== false }),

  // —— Staff management (owner only) ——
  getCashiers: () => api.get("/staff/cashiers"),
  createCashier: (body) => api.post("/staff/cashiers", body),
  updateCashierMenus: (cashierId, body) => api.put(`/staff/cashiers/${idSeg(cashierId)}/menus`, body),
  deleteCashier: (cashierId) => api.delete(`/staff/cashiers/${idSeg(cashierId)}`),

  // —— Sales reps ——
  getSalesRepDashboard: () => api.get("/rep/dashboard"),
  getSalesRepPolicy: () => api.get("/rep/policy"),
  getSalesRepActivity: () => api.get("/rep/activity"),
  getSalesRepPlans: () => api.get("/rep/plans"),
  getSalesRepClients: () => api.get("/rep/clients"),
  createSalesRepLead: (body) => api.post("/rep/leads", body),
  getSalesRepLeads: (params = {}) => {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", String(params.status));
    const s = q.toString();
    return api.get(`/rep/leads${s ? `?${s}` : ""}`);
  },
  updateSalesRepLead: (id, body) => api.patch(`/rep/leads/${idSeg(id)}`, body),
  convertSalesRepLead: (id, body, options = {}) =>
    api.post(`/rep/leads/${idSeg(id)}/convert`, body, {
      idempotencyKey: options.idempotencyKey || globalThis.crypto?.randomUUID?.(),
    }),
  getSalesRepTasks: (params = {}) => {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", String(params.status));
    const s = q.toString();
    return api.get(`/rep/tasks${s ? `?${s}` : ""}`);
  },
  updateSalesRepTask: (id, body) => api.patch(`/rep/tasks/${idSeg(id)}`, body),
  getSalesRepOwnerMenuPreview: (ownerId) => api.get(`/rep/owners/${idSeg(ownerId)}/menu-preview`),
  searchRepOwners: (params) => {
    const q = params?.search != null ? String(params.search).trim() : "";
    if (q.length < 2) return Promise.resolve({ ok: true, data: [] });
    const qs = new URLSearchParams({ search: q });
    return api.get(`/rep/owners/search?${qs.toString()}`);
  },
  repCreateOwner: (body) => api.post("/rep/owners", body),
  repActivateSubscription: (body) => api.post("/rep/subscriptions/activate", body),
  repIssueDiscountCode: (body) => api.post("/rep/discount-codes", body),

  // —— Platform admin: sales rep management ——
  adminListSalesReps: () => api.get("/admin/sales-reps"),
  adminCreateSalesRep: (body) => api.post("/admin/sales-reps", body),
  adminUpdateSalesRep: (id, body) => api.patch(`/admin/sales-reps/${idSeg(id)}`, body),

  // —— Mall Dashboard ——
  getMallOverview: () => api.get("/v2/mall-dashboard/overview"),
  getMallUsage: () => api.get("/v2/mall-dashboard/usage"),
  getMallSettings: () => api.get("/v2/mall-dashboard/settings"),
  updateMallSettings: (body) => api.put("/v2/mall-dashboard/settings", body),
  uploadMallAsset: async (formData) => {
    const res = await uploadForm("/v2/mall-dashboard/uploads", formData);
    return res?.data && typeof res.data === "object" ? res.data : res;
  },
  getMallAnalytics: () => api.get("/v2/mall-dashboard/analytics"),
  getMallRestaurants: () => api.get("/v2/mall-dashboard/restaurants"),
  createMallRestaurant: (body) => api.post("/v2/mall-dashboard/restaurants/create", body),
  updateMallRestaurantStatus: (menuId, body) => api.put(`/v2/mall-dashboard/restaurants/${idSeg(menuId)}/status`, body),
  updateMallRestaurantCategories: (menuId, body) => api.put(`/v2/mall-dashboard/restaurants/${idSeg(menuId)}/categories`, body),
  getMallCategories: () => api.get("/v2/mall-dashboard/categories"),
  createMallCategory: (body) => api.post("/v2/mall-dashboard/categories", body),
  updateMallCategory: (id, body) => api.put(`/v2/mall-dashboard/categories/${idSeg(id)}`, body),
  deleteMallCategory: (id) => api.delete(`/v2/mall-dashboard/categories/${idSeg(id)}`),
  getMallAnnouncements: () => api.get("/v2/mall-dashboard/announcements"),
  createMallAnnouncement: (body) => api.post("/v2/mall-dashboard/announcements", body),
  updateMallAnnouncement: (id, body) => api.put(`/v2/mall-dashboard/announcements/${idSeg(id)}`, body),
  deleteMallAnnouncement: (id) => api.delete(`/v2/mall-dashboard/announcements/${idSeg(id)}`),
  getMallPromotions: () => api.get("/v2/mall-dashboard/promotions"),
  createMallPromotion: (body) => api.post("/v2/mall-dashboard/promotions", body),
  updateMallPromotion: (id, body) => api.put(`/v2/mall-dashboard/promotions/${idSeg(id)}`, body),
  deleteMallPromotion: (id) => api.delete(`/v2/mall-dashboard/promotions/${idSeg(id)}`),
  postMallEvent: (slug, body) => api.post(`/public/malls/${idSeg(slug)}/events`, body, { skipAuth: true }),

  getResellerCollaborator: (menuId) => api.get(`/menus/${idSeg(menuId)}/collaborators/reseller`),
  updateResellerCollaborator: (menuId, body) => api.put(`/menus/${idSeg(menuId)}/collaborators/reseller`, body),
};
