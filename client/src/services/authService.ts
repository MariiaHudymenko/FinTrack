import api from "./apiClient";
import type { AuthResponse } from "../types/auth";

export type LoginPayload = { email: string; password: string };
export type RegisterPayload = { name: string; email: string; password: string };

export const authService = {
  login: async (data: LoginPayload): Promise<AuthResponse> => {
    const res = await api.post("/auth/login", data);
    return res.data as AuthResponse;
  },

  register: async (data: RegisterPayload): Promise<AuthResponse> => {
    const res = await api.post("/auth/register", data);
    return res.data as AuthResponse;
  },

  me: async () => {
    const res = await api.get("/auth/me");
    return res.data as { user: AuthResponse["user"] };
  },
};
