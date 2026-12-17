import "server-only";
import { serverFetch } from "@/shared/api/server-fetch";
import type { CategoryDetails } from "../types/category";

export async function getCategoryOnServer(
  slug: string,
): Promise<CategoryDetails | null> {
  try {
    return await serverFetch<CategoryDetails>(
      `/categories/${encodeURIComponent(slug)}`,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("API error: 404")) {
      return null;
    }

    throw error;
  }
}
