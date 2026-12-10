import { apiClient } from "@/shared/api/client";
import type { PaginatedResponse } from "@/shared/api/types";
import { COMMENTS_PAGE_SIZE } from "../constants/pagination";
import type { BuildComment } from "../types/comment";

export function getComments(
  buildId: string,
  page = 1,
  limit = COMMENTS_PAGE_SIZE,
): Promise<PaginatedResponse<BuildComment>> {
  return apiClient
    .get<PaginatedResponse<BuildComment>>(`/builds/${buildId}/comments`, {
      params: { page, limit },
    })
    .then(({ data }) => data);
}
