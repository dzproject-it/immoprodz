import { api } from "./client";

export type AlerteEmailType =
  | "nouveau_projet"
  | "baisse_prix"
  | "nouvelle_phase"
  | "disponibilite"
  | "promotion";

export const emailApi = {
  sendAlerte: (data: {
    type: AlerteEmailType;
    email: string;
    projetNom: string;
    wilaya: string;
    details?: string;
  }) => api.post("/email/alerte", data),
  sendResetPassword: (data: { email: string; resetUrl: string }) =>
    api.post("/email/reset-password", data),
};
