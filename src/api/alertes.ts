import { api } from "./client";

export interface AlertePayload {
  projetId: string;
  projetNom: string;
  types: string[];
  email: string;
}

export const alertesApi = {
  getAll: () => api.get("/alertes"),
  create: (data: AlertePayload) => api.post("/alertes", data),
  update: (id: string, data: Partial<AlertePayload & { active: boolean }>) =>
    api.put(`/alertes/${id}`, data),
  delete: (id: string) => api.delete(`/alertes/${id}`),
};
