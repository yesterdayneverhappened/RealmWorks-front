import { apiClient } from "@/shared/api/client";
import type { LoginPayload, TokenPair } from "../types/auth";

export async function login(payload: LoginPayload): Promise<TokenPair> {
  const { data } = await apiClient.post<TokenPair>("/auth/login", payload);

  return data;
}
