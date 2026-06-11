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

export const ayanAdminApi = {
  getSettings: () => api.get("/admin/ayan/settings"),
  patchSettings: (body) => api.patch("/admin/ayan/settings", body),

  listKnowledge: (params = {}) => api.get(`/admin/ayan/knowledge${qs(params)}`),
  createKnowledge: (body) => api.post("/admin/ayan/knowledge", body),
  updateKnowledge: (id, body) => api.patch(`/admin/ayan/knowledge/${idSeg(id)}`, body),
  deleteKnowledge: (id) => api.delete(`/admin/ayan/knowledge/${idSeg(id)}`),

  listTickets: (params = {}) => api.get(`/admin/ayan/tickets${qs(params)}`),
  patchTicket: (id, body) => api.patch(`/admin/ayan/tickets/${idSeg(id)}`, body),

  listConversations: () => api.get("/admin/ayan/conversations"),
  getConversation: (id) => api.get(`/admin/ayan/conversations/${idSeg(id)}`),
};
