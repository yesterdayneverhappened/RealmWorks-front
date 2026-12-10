import { apiClient } from "@/shared/api/client";
import type { BuildComment } from "../types/comment";

export async function createComment(
  buildId: string,
  content: string,
): Promise<BuildComment> {
  const { data } = await apiClient.post<BuildComment>(
    `/builds/${buildId}/comment`,
    { content },
  );

  return data;
}
