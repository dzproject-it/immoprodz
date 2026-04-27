import { api } from "./client";

export const favorisApi = {
  getAll: () => api.get<{ projetId: string }[]>("/projets/favoris"),
  add: (projetId: string) => api.post(`/projets/favoris/${projetId}`),
  remove: (projetId: string) => api.delete(`/projets/favoris/${projetId}`),
};
