/**
 * Menu domain — all REST calls for menus, catalog, uploads, and menu-scoped orders/analytics.
 * Built on {@link import("../../lib/api/apiClient.js").api}.
 */

import { api, publicJson, uploadForm } from "../../lib/api/apiClient";

function idSeg(id) {
  return encodeURIComponent(id);
}

export const menuApi = {
  getMe: () => api.get("/auth/me"),

  // —— Menus (authenticated) ——
  listMenus: () => api.get("/menus"),

  getMenu: (menuId) => api.get(`/menus/${idSeg(menuId)}`),

  createMenu: (data) => api.post("/menus", data),

  updateMenu: (menuId, data) => api.put(`/menus/${idSeg(menuId)}`, data),

  deleteMenu: (menuId) => api.delete(`/menus/${idSeg(menuId)}`),

  /** Public published menu JSON (no Bearer). */
  getPublishedMenuBySlug: (slug) => publicJson(`/menu/${idSeg(slug)}`),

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

  /** Guest checkout — no auth header. */
  placePublicOrder: (payload, options = {}) => api.post("/orders", payload, { ...options, skipAuth: true }),

  // —— Analytics ——
  getAnalytics: (menuId, days = 14) =>
    api.get(`/menus/${idSeg(menuId)}/analytics?days=${encodeURIComponent(String(days))}`),

  // —— Staff management (owner only) ——
  getCashiers: () => api.get("/staff/cashiers"),
  createCashier: (body) => api.post("/staff/cashiers", body),
  updateCashierMenus: (cashierId, body) => api.put(`/staff/cashiers/${idSeg(cashierId)}/menus`, body),
  deleteCashier: (cashierId) => api.delete(`/staff/cashiers/${idSeg(cashierId)}`),
};
