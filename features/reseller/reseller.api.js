import { api } from "../../lib/api/apiClient";

function idSeg(id) {
  return encodeURIComponent(id);
}

export const resellerApi = {
  register: (body) => api.post("/reseller/auth/register", body, { skipAuth: true }),

  getStatus: () => api.get("/reseller/auth/status"),

  getDashboard: () => api.get("/reseller/dashboard"),

  listMenus: () => api.get("/reseller/menus"),

  createMenu: (body) => api.post("/reseller/menus", body),

  getMenu: (id) => api.get(`/reseller/menus/${idSeg(id)}`),

  updateMenu: (id, body) => api.put(`/reseller/menus/${idSeg(id)}`, body),

  deleteMenu: (id) => api.delete(`/reseller/menus/${idSeg(id)}`),

  transferMenu: (id, body) => api.post(`/reseller/menus/${idSeg(id)}/transfer`, body),

  revertTransfer: (id) => api.post(`/reseller/menus/${idSeg(id)}/revert-transfer`),

  listClients: () => api.get("/reseller/clients"),

  listCommissions: () => api.get("/reseller/commissions"),
};
