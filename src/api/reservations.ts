import { api } from "./client";

export interface ReservationPayload {
  promoteurId: string;
  projetId: string;
  bienId?: string;
  clientNom: string;
  clientEmail: string;
  clientTelephone?: string;
  montant?: number;
  messageClient?: string;
}

export const reservationsApi = {
  getAll: (params?: { promoteurId?: string; statut?: string; limit?: number; offset?: number }) =>
    api.get("/reservations", { params }),
  create: (data: ReservationPayload) => api.post("/reservations", data),
  updateStatut: (id: string, statut: string) =>
    api.put(`/reservations/${id}/statut`, { statut }),
};
