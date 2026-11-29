import "server-only";
import { serverFetch } from "@/shared/api/server-fetch";
import type { PaginatedResponse } from "@/shared/api/types";
import type { Build, BuildsQuery } from "../types/build";

export function getBuildsOnServer(
  query: BuildsQuery = {},
): Promise<PaginatedResponse<Build>> {
  return serverFetch<PaginatedResponse<Build>>("/builds", { ...query });
}
