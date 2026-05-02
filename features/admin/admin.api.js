/**
 * Platform admin API — paths relative to API base (includes `/api`).
 * Backend must implement these routes; see docs/admin/openapi-admin.yaml.
 */

import { api } from "../../lib/api/apiClient";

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
};
