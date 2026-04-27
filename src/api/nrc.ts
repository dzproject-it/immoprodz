import { api } from "./client";

export const nrcApi = {
  verify: (nrc: string, wilaya: string) => api.post("/verify-nrc", { nrc, wilaya }),
};
