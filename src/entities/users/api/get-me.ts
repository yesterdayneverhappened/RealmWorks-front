import { apiClient } from "@/shared/api/client";
import type { CurrentUser } from "../types/auth";

export async function getMe(): Promise<CurrentUser> {
  const { data } = await apiClient.get<CurrentUser>("/users/me");

  return data;
}
