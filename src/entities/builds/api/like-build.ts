import { apiClient } from "@/shared/api/client";

export function likeBuild(buildId: string): Promise<void> {
  return apiClient.post(`/builds/${buildId}/like`).then(() => undefined);
}

export function unlikeBuild(buildId: string): Promise<void> {
  return apiClient.delete(`/builds/${buildId}/like`).then(() => undefined);
}
