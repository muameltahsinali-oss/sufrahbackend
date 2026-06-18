import { getToken } from "../../lib/auth";
import { api } from "../../lib/api/apiClient";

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

export const supportApi = {
  getSettings: () => api.get("/support/settings"),

  getKnowledge: (params = {}) => api.get(`/support/knowledge${qs(params)}`),

  listTickets: () => api.get("/support/tickets"),

  createTicket: (body) => api.post("/support/tickets", body),

  listChatSessions: (params = {}) => api.get(`/support/chat-sessions${qs(params)}`),

  getChatMemory: (params = {}) => api.get(`/support/chat-memory${qs(params)}`),

  createChatSession: (body) => api.post("/support/chat-sessions", body),

  getChatSession: (sessionId) => api.get(`/support/chat-sessions/${encodeURIComponent(sessionId)}`),

  storeChatMessage: (sessionId, body) =>
    api.post(`/support/chat-sessions/${encodeURIComponent(sessionId)}/messages`, body),

  getAyanTemplatePreview: async (templateId, locale = "ar") => {
    const headers = { Accept: "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const params = new URLSearchParams({
      template_id: String(templateId),
      locale: locale === "en" ? "en" : "ar",
    });
    const response = await fetch(`/api/ai/ayan/template-preview?${params}`, { headers });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload?.message || "Preview failed.");
    }
    return payload;
  },

  sendAyanMessage: async (body) => {
    const headers = { Accept: "application/json", "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch("/api/ai/ayan/chat", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        payload && typeof payload === "object" && typeof payload.message === "string"
          ? payload.message
          : `Ayan request failed (${response.status}).`;
      const err = new Error(message);
      err.status = response.status;
      err.code = payload?.code || null;
      err.retryable = payload?.retryable === true;
      throw err;
    }
    return payload;
  },

  createHandoffTicket: async (body) => {
    const headers = { Accept: "application/json", "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch("/api/ai/ayan/handoff", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        payload && typeof payload === "object" && typeof payload.message === "string"
          ? payload.message
          : `Handoff failed (${response.status}).`;
      throw new Error(message);
    }
    return payload;
  },
};
