import { api } from "../../lib/api/apiClient";

function idSeg(id) {
  return encodeURIComponent(id);
}

export const crmApi = {
  getAbilities: () => api.get("/crm/abilities"),
  listLostReasons: () => api.get("/crm/lost-reasons"),
  startImpersonation: (ownerUserId) =>
    api.post("/rep/impersonation/start", { owner_user_id: Number(ownerUserId) }),
  stopImpersonation: () => api.delete("/rep/impersonation"),
  getLeadTransitions: (id, scope = "rep") =>
    api.get(`/${scope}/leads/${idSeg(id)}/transitions`),
};
