import { apiClient } from "@/shared/api/client";
import type { RegisteredUser, RegisterPayload } from "../types/auth";

export async function register(
  payload: RegisterPayload,
): Promise<RegisteredUser> {
  const { data } = await apiClient.post<RegisteredUser>("/users", payload);

  return data;
}
