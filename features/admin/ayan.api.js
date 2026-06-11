import { getToken } from "../../lib/auth";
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

  listKnowledgeCandidates: (params = {}) => api.get(`/admin/ayan/knowledge-candidates${qs(params)}`),
  createKnowledgeCandidate: (body) => api.post("/admin/ayan/knowledge-candidates", body),
  patchKnowledgeCandidate: (id, body) => api.patch(`/admin/ayan/knowledge-candidates/${idSeg(id)}`, body),
  approveKnowledgeCandidate: (id) => api.post(`/admin/ayan/knowledge-candidates/${idSeg(id)}/approve`),
  rejectKnowledgeCandidate: (id, body) => api.post(`/admin/ayan/knowledge-candidates/${idSeg(id)}/reject`, body),

  suggestKnowledgeFromTicket: async (ticketId) => {
    const headers = { Accept: "application/json", "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch("/api/ai/ayan/knowledge-candidate", {
      method: "POST",
      headers,
      body: JSON.stringify({ ticket_id: ticketId }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload?.message || "Suggest failed.");
    }
    return payload;
  },
};
