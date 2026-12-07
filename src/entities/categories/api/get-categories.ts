import { apiClient } from "@/shared/api/client";
import type { PaginatedResponse } from "@/shared/api/types";
import type { Category } from "../types/category";

export async function getCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<PaginatedResponse<Category>>(
    "/categories",
    { params: { limit: 50 } },
  );

  return data.data;
}
