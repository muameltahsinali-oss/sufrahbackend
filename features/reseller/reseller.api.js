import { api } from "../../lib/api/apiClient";

function idSeg(id) {
  return encodeURIComponent(id);
}

export const resellerApi = {
  register: (body) => api.post("/reseller/auth/register", body, { skipAuth: true }),

  getStatus: () => api.get("/reseller/auth/status"),

  getDashboard: () => api.get("/reseller/dashboard"),

  getAnalytics: () => api.get("/reseller/analytics"),

  getWallet: () => api.get("/reseller/wallet"),

  getPortfolio: () => api.get("/reseller/portfolio"),

  getReferral: () => api.get("/reseller/referral"),

  trackReferral: (code, params = {}) =>
    api.get(`/reseller/referral/${idSeg(code)}/track`, { params, skipAuth: true }),

  getPublicPortfolio: (code) => api.get(`/reseller/portfolio/${idSeg(code)}`, { skipAuth: true }),

  getNotifications: () => api.get("/reseller/notifications"),

  markNotificationRead: (id) => api.post(`/reseller/notifications/${idSeg(id)}/read`),

  markAllNotificationsRead: () => api.post("/reseller/notifications/read-all"),

  getAuditLogs: () => api.get("/reseller/audit-logs"),

  listLeads: (params) => api.get("/reseller/leads", { params }),

  createLead: (body) => api.post("/reseller/leads", body),

  updateLead: (id, body) => api.patch(`/reseller/leads/${idSeg(id)}`, body),

  deleteLead: (id) => api.delete(`/reseller/leads/${idSeg(id)}`),

  wizardCreateMenu: (body) => api.post("/reseller/menus/wizard", body),

  listMenus: () => api.get("/reseller/menus"),

  createMenu: (body) => api.post("/reseller/menus", body),

  getMenu: (id) => api.get(`/reseller/menus/${idSeg(id)}`),

  updateMenu: (id, body) => api.put(`/reseller/menus/${idSeg(id)}`, body),

  deleteMenu: (id) => api.delete(`/reseller/menus/${idSeg(id)}`),

  transferMenu: (id, body) => api.post(`/reseller/menus/${idSeg(id)}/transfer`, body),

  resendTransfer: (id) => api.post(`/reseller/menus/${idSeg(id)}/transfer/resend`),

  cancelTransfer: (id) => api.post(`/reseller/menus/${idSeg(id)}/transfer/cancel`),

  revertTransfer: (id) => api.post(`/reseller/menus/${idSeg(id)}/revert-transfer`),

  acceptTransfer: (token) => api.post("/reseller/transfers/accept", { token }),

  listClients: () => api.get("/reseller/clients"),

  listCommissions: () => api.get("/reseller/commissions"),
};
