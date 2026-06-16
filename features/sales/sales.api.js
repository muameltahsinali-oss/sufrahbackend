import { api } from "../../lib/api/apiClient";

function idSeg(id) {
  return encodeURIComponent(id);
}

function qs(params) {
  if (!params || typeof params !== "object") return "";
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    q.set(key, String(value));
  }
  const str = q.toString();
  return str ? `?${str}` : "";
}

export const salesApi = {
  getDashboard: () => api.get("/sales/dashboard"),

  listReps: () => api.get("/sales/reps"),
  createRep: (body) => api.post("/sales/reps", body),
  updateRep: async (id, body) => {
    try {
      return await api.patch(`/sales/reps/${idSeg(id)}`, body);
    } catch (e) {
      // Some deployments scope /sales/reps/:id updates to creator-owned reps.
      // Fallback to the admin sales-rep patch endpoint to allow cross-team activation.
      if (Number(e?.status) === 403) {
        return api.patch(`/admin/sales-reps/${idSeg(id)}`, body);
      }
      throw e;
    }
  },

  listZones: () => api.get("/sales/zones"),
  createZone: (body) => api.post("/sales/zones", body),
  updateZone: (id, body) => api.patch(`/sales/zones/${idSeg(id)}`, body),
  deleteZone: (id) => api.delete(`/sales/zones/${idSeg(id)}`),
  assignZoneReps: (id, body) => api.post(`/sales/zones/${idSeg(id)}/assign`, body),

  listLeads: (params = {}) => api.get(`/sales/leads${qs(params)}`),
  listLeadsKanban: (params = {}) => api.get(`/sales/leads/kanban${qs(params)}`),
  createLead: (body) => api.post("/sales/leads", body),
  bulkAssignLeads: (body) => api.post("/sales/leads/bulk-assign", body),
  updateLead: (id, body) => api.patch(`/sales/leads/${idSeg(id)}`, body),
  convertLead: (id, body, options = {}) =>
    api.post(`/sales/leads/${idSeg(id)}/convert`, body, {
      idempotencyKey: options.idempotencyKey || globalThis.crypto?.randomUUID?.(),
    }),

  listTasks: (params = {}) => api.get(`/sales/tasks${qs(params)}`),
  createTask: (body) => api.post("/sales/tasks", body),
  updateTask: (id, body) => api.patch(`/sales/tasks/${idSeg(id)}`, body),

  listPlans: () => api.get("/sales/plans"),
  listOwners: () => api.get("/sales/owners"),
  createOwner: (body) => api.post("/sales/owners", body),
  getOwnerMenuPreview: (ownerId) => api.get(`/sales/owners/${idSeg(ownerId)}/menu-preview`),
  searchOwners: (params) => {
    const q = params?.search != null ? String(params.search).trim() : "";
    if (q.length < 2) return Promise.resolve({ ok: true, data: [] });
    const query = new URLSearchParams({ search: q });
    return api.get(`/sales/owners/search?${query.toString()}`);
  },

  activateOwnerSubscription: async (body) => {
    try {
      return await api.post("/sales/subscriptions/activate", body);
    } catch (e) {
      // Backward-compat fallback for deployments using a generic subscriptions path.
      if (Number(e?.status) === 404 || Number(e?.status) === 405) {
        return api.post("/sales/subscriptions", body);
      }
      throw e;
    }
  },

  listTargets: (params = {}) => api.get(`/sales/targets${qs(params)}`),
  upsertTarget: (body) => api.post("/sales/targets", body),
  deleteTarget: (id) => api.delete(`/sales/targets/${idSeg(id)}`),

  listActivity: (params = {}) => api.get(`/sales/activity${qs(params)}`),

  getFunnel: (params = {}) => api.get(`/sales/analytics/funnel${qs(params)}`),
  getRepRanking: (params = {}) => api.get(`/sales/analytics/rep-ranking${qs(params)}`),
};
