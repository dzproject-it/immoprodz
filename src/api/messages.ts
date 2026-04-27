import { api } from "./client";

export interface MessagePayload {
  promoteurId: string;
  projetId?: string;
  clientNom: string;
  clientEmail: string;
  sujet: string;
  message: string;
}

export const messagesApi = {
  getAll: (params?: { promoteurId?: string; limit?: number }) =>
    api.get<{ messages: object[]; nbNonLus: number }>("/messages", { params }),
  create: (data: MessagePayload) => api.post("/messages", data),
  markLu: (id: string) => api.put(`/messages/${id}/lu`),
  markAllLu: (promoteurId: string) => api.put("/messages/lu/all", { promoteurId }),
};
