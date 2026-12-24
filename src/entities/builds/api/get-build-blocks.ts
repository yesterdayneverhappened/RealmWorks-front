import { apiClient } from "@/shared/api/client";
import type { BuildBlockUsage } from "../types/build";

export async function getBuildBlocks(): Promise<BuildBlockUsage[]> {
  const { data } = await apiClient.get<BuildBlockUsage[]>("/builds/blocks");

  return data;
}
