import "server-only";
import { serverFetch } from "@/shared/api/server-fetch";
import type { Build } from "../types/build";

export async function getBuildOnServer(id: string): Promise<Build | null> {
  try {
    return await serverFetch<Build>(`/builds/${id}`);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("API error: 404")) {
      return null;
    }

    throw error;
  }
}
