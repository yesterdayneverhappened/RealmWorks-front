import { apiClient } from "@/shared/api/client";

export async function getFileUrl(key: string): Promise<string> {
  const { data } = await apiClient.get<{ url: string }>("/files/url", {
    params: { key },
  });

  return data.url;
}
