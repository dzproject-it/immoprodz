import { api } from "./client";

export const parrainageApi = {
  validateCode: (code: string) => api.post("/parrainage/validate-code", { code }),
  myCode: () => api.post<{ code: string }>("/parrainage/my-code"),
  apply: (code: string) => api.post("/parrainage/apply", { code }),
};
