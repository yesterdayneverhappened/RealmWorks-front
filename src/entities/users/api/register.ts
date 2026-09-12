import { apiClient } from "@/shared/api/client";
import type { AuthResponse, RegisterPayload } from "../types/auth";

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", payload);

  return data;
}
