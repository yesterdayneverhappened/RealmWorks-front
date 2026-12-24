import { apiClient } from "@/shared/api/client";
import type { PaginatedResponse } from "@/shared/api/types";

export interface TagOption {
  id: string;
  name: string;
  slug: string;
}

export async function getTags(): Promise<TagOption[]> {
  const { data } = await apiClient.get<PaginatedResponse<TagOption>>("/tags", {
    params: { limit: 50 },
  });

  return data.data;
}
