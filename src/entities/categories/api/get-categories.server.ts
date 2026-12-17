import "server-only";
import { serverFetch } from "@/shared/api/server-fetch";
import type { PaginatedResponse } from "@/shared/api/types";
import type { CategorySummary } from "../types/category";

export async function getCategoriesOnServer(): Promise<CategorySummary[]> {
  const { data } = await serverFetch<PaginatedResponse<CategorySummary>>(
    "/categories",
    { limit: 50 },
  );

  return data;
}
