import { apiClient } from "@/shared/api/client";
import type { AuthResponse, LoginPayload } from "../types/auth";

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);

  return data;
}
