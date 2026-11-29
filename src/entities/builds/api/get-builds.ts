import { apiClient } from "@/shared/api/client";
import type { PaginatedResponse } from "@/shared/api/types";
import type { Build, BuildsQuery } from "../types/build";

export async function getBuilds(
  query: BuildsQuery = {},
): Promise<PaginatedResponse<Build>> {
  const { data } = await apiClient.get<PaginatedResponse<Build>>("/builds", {
    params: query,
  });

  return data;
}
