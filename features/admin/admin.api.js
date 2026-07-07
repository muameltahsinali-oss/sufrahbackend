/**
 * Platform admin API — paths relative to API base (includes `/api`).
 * Backend must implement these routes; see docs/admin/openapi-admin.yaml.
 */

import { api, uploadForm } from "../../lib/api/apiClient";

function idSeg(id) {
  return encodeURIComponent(id);
}

function qs(params) {
  if (!params || typeof params !== "object") return "";
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    u.set(k, String(v));
  }
  const s = u.toString();
  return s ? `?${s}` : "";
}

export const adminApi = {
  getAdminMe: () => api.get("/admin/me"),

  listUsers: (params = {}) => api.get(`/admin/users${qs(params)}`),

  updateUser: (userId, body) => api.patch(`/admin/users/${idSeg(userId)}`, body),

  listClients: (params = {}) => api.get(`/admin/clients${qs(params)}`),

  createClient: (body) => api.post("/admin/clients", body),

  getClient: (clientId) => api.get(`/admin/clients/${idSeg(clientId)}`),

  patchClient: (clientId, body) => api.patch(`/admin/clients/${idSeg(clientId)}`, body),

  listPlans: () => api.get("/admin/plans"),

  createPlan: (body) => api.post("/admin/plans", body),

  updatePlan: (planId, body) => api.patch(`/admin/plans/${idSeg(planId)}`, body),

  listSubscriptions: (params = {}) => api.get(`/admin/subscriptions${qs(params)}`),

  assignSubscription: (body) => api.post("/admin/subscriptions", body),

  patchSubscription: (subscriptionId, body) =>
    api.patch(`/admin/subscriptions/${idSeg(subscriptionId)}`, body),

  listPayments: (params = {}) => api.get(`/admin/payments${qs(params)}`),

  createPayment: (body) => api.post("/admin/payments", body),

  getAnalyticsSummary: (params = {}) => api.get(`/admin/analytics/summary${qs(params)}`),

  getStatsOverview: (params = {}) => api.get(`/admin/stats/overview${qs(params)}`),

  getHealth: () => api.get("/admin/health"),

  getPlatformStatus: () => api.get("/admin/platform/status"),

  patchPlatformStatus: (body) => api.patch("/admin/platform/status", body),

  listAnnouncements: (params = {}) => api.get(`/admin/announcements${qs(params)}`),

  createAnnouncement: (body) => api.post("/admin/announcements", body),

  updateAnnouncement: (id, body) => api.put(`/admin/announcements/${idSeg(id)}`, body),

  deleteAnnouncement: (id) => api.delete(`/admin/announcements/${idSeg(id)}`),

  listAuditLogs: (params = {}) => api.get(`/admin/audit-logs${qs(params)}`),

  requestReportExport: (body) => api.post("/admin/reports/export", body),

  listErrors: (params = {}) => api.get(`/admin/errors${qs(params)}`),

  listScheduledReports: () => api.get("/admin/reports/scheduled"),

  // —— Platform admin: sales reps ——
  listSalesReps: () => api.get("/admin/sales-reps"),

  createSalesRep: (body) => api.post("/admin/sales-reps", body),

  updateSalesRep: (repId, body) => api.patch(`/admin/sales-reps/${idSeg(repId)}`, body),

  listResellers: () => api.get("/admin/resellers"),

  approveReseller: (id) => api.post(`/admin/resellers/${idSeg(id)}/approve`),

  rejectReseller: (id, body) => api.post(`/admin/resellers/${idSeg(id)}/reject`, body),

  suspendReseller: (id, body) => api.post(`/admin/resellers/${idSeg(id)}/suspend`, body),

  listResellerCommissions: (params = {}) => api.get(`/admin/reseller-commissions${qs(params)}`),

  markResellerCommissionPaid: (id) => api.post(`/admin/reseller-commissions/${idSeg(id)}/mark-paid`),

  getResellersDashboard: () => api.get("/admin/resellers/dashboard"),

  updateReseller: (id, body) => api.patch(`/admin/resellers/${idSeg(id)}`, body),

  listResellerPayoutRequests: (params = {}) => api.get(`/admin/reseller-payout-requests${qs(params)}`),

  approveResellerPayout: (id) => api.post(`/admin/reseller-payout-requests/${idSeg(id)}/approve`),

  rejectResellerPayout: (id, body) => api.post(`/admin/reseller-payout-requests/${idSeg(id)}/reject`, body),

  markResellerPayoutPaid: (id) => api.post(`/admin/reseller-payout-requests/${idSeg(id)}/mark-paid`),

  // —— Malls ——
  listMalls: (params = {}) => api.get(`/admin/malls${qs(params)}`),

  createMall: (body) => api.post("/admin/malls", body),

  getMall: (mallId) => api.get(`/admin/malls/${idSeg(mallId)}`),

  updateMall: (mallId, body) => api.patch(`/admin/malls/${idSeg(mallId)}`, body),

  suspendMall: (mallId) => api.post(`/admin/malls/${idSeg(mallId)}/suspend`),

  reactivateMall: (mallId) => api.post(`/admin/malls/${idSeg(mallId)}/reactivate`),

  transferMallOwnership: (mallId, body) => api.post(`/admin/malls/${idSeg(mallId)}/transfer`, body),

  listShowcaseMenus: () => api.get("/admin/showcase/menus"),

  createShowcaseMenu: (body) => api.post("/admin/showcase/menus", body),

  updateShowcaseMenu: (id, body) => api.patch(`/admin/showcase/menus/${idSeg(id)}`, body),

  deleteShowcaseMenu: (id) => api.delete(`/admin/showcase/menus/${idSeg(id)}`),

  reorderShowcaseMenus: (body) => api.post("/admin/showcase/menus/reorder", body),

  searchShowcaseMenuOptions: (q, limit = 8) =>
    api.get(`/admin/showcase/menu-options${qs({ q, limit })}`),

  getLandingSections: () => api.get("/admin/landing/sections"),

  patchLandingSections: (body) => api.patch("/admin/landing/sections", body),

  listMediaLibrary: (params = {}) => api.get(`/admin/media-library${qs(params)}`),

  createMediaLibraryEntry: (formData) => uploadForm("/admin/media-library", formData),

  updateMediaLibraryEntry: (id, body) => api.patch(`/admin/media-library/${idSeg(id)}`, body),

  deleteMediaLibraryEntry: (id) => api.delete(`/admin/media-library/${idSeg(id)}`),

  importMediaLibraryFromDrive: (formData) => uploadForm("/admin/media-library/import-drive", formData),
};
