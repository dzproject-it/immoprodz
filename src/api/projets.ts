import { api } from "./client";

export interface ProjetFilters {
  wilaya?: string;
  type?: string;
  gamme?: string;
  prixMin?: number;
  prixMax?: number;
  search?: string;
  limit?: number;
  offset?: number;
}

export const projetsApi = {
  getAll: (filters?: ProjetFilters) => api.get("/projets", { params: filters }),
  getById: (id: string) => api.get(`/projets/${id}`),
  getBiens: (id: string) => api.get(`/projets/${id}/biens`),
};
