import "server-only";
import { serverFetch } from "@/shared/api/server-fetch";
import type { PaginatedResponse } from "@/shared/api/types";
import { COMMENTS_PAGE_SIZE } from "../constants/pagination";
import type { BuildComment } from "../types/comment";

export function getCommentsOnServer(
  buildId: string,
  page = 1,
  limit = COMMENTS_PAGE_SIZE,
): Promise<PaginatedResponse<BuildComment>> {
  return serverFetch<PaginatedResponse<BuildComment>>(
    `/builds/${buildId}/comments`,
    { page, limit },
  );
}
