import { api } from "./client";

export const avatarsApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("avatar", file);
    return api.post<{ avatarUrl: string }>("/avatars", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};
