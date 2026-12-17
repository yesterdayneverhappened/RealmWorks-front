import "server-only";
import { serverFetch } from "@/shared/api/server-fetch";
import type { PopularCreator } from "../types/user";

export function getPopularUsersOnServer(limit = 4): Promise<PopularCreator[]> {
  return serverFetch<PopularCreator[]>("/users/popular", { limit });
}
