import { api } from "./client";

export const promoteursApi = {
  getAll: () => api.get("/promoteurs"),
  getById: (id: string) => api.get(`/promoteurs/${id}`),
};
