import { api } from "./client";

export interface SignUpPayload {
  email: string;
  password: string;
  prenom: string;
  nom: string;
  telephone?: string;
  role?: string;
  referralCodeUsed?: string;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export const authApi = {
  signUp: (data: SignUpPayload) => api.post("/auth/signup", data),
  signIn: (data: SignInPayload) => api.post<{ token: string; user: object }>("/auth/signin", data),
  signOut: () => api.post("/auth/signout"),
  me: () => api.get("/auth/me"),
  updateMe: (data: object) => api.put("/auth/me", data),
  resetPasswordRequest: (email: string) => api.post("/auth/reset-password/request", { email }),
  resetPasswordConfirm: (token: string, newPassword: string) =>
    api.post("/auth/reset-password/confirm", { token, newPassword }),
  otpSend: (email: string) => api.post("/auth/otp/send", { email }),
  otpVerify: (email: string, token: string) => api.post("/auth/otp/verify", { email, token }),
};
