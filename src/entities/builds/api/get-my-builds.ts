import { apiClient } from "@/shared/api/client";
import type { PaginatedResponse } from "@/shared/api/types";
import type { Build } from "../types/build";

export async function getMyBuilds(): Promise<PaginatedResponse<Build>> {
  const { data } = await apiClient.get<PaginatedResponse<Build>>("/builds/mine", {
    params: { limit: 20 },
  });

  return data;
}
