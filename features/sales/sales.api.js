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
  updateRep: (id, body) => api.patch(`/sales/reps/${idSeg(id)}`, body),

  listZones: () => api.get("/sales/zones"),
  createZone: (body) => api.post("/sales/zones", body),
  updateZone: (id, body) => api.patch(`/sales/zones/${idSeg(id)}`, body),
  deleteZone: (id) => api.delete(`/sales/zones/${idSeg(id)}`),
  assignZoneReps: (id, body) => api.post(`/sales/zones/${idSeg(id)}/assign`, body),

  listLeads: (params = {}) => api.get(`/sales/leads${qs(params)}`),
  createLead: (body) => api.post("/sales/leads", body),
  bulkAssignLeads: (body) => api.post("/sales/leads/bulk-assign", body),
  updateLead: (id, body) => api.patch(`/sales/leads/${idSeg(id)}`, body),

  listTasks: (params = {}) => api.get(`/sales/tasks${qs(params)}`),
  createTask: (body) => api.post("/sales/tasks", body),
  updateTask: (id, body) => api.patch(`/sales/tasks/${idSeg(id)}`, body),

  listTargets: (params = {}) => api.get(`/sales/targets${qs(params)}`),
  upsertTarget: (body) => api.post("/sales/targets", body),
  deleteTarget: (id) => api.delete(`/sales/targets/${idSeg(id)}`),

  listActivity: (params = {}) => api.get(`/sales/activity${qs(params)}`),
};
