import { apiClient } from "@/shared/api/client";
import type { CreateBuildPayload } from "../types/create-build";

export async function createBuild(
  payload: CreateBuildPayload,
): Promise<{ id: string }> {
  const { data } = await apiClient.post<{ id: string }>("/builds", payload);

  return data;
}
