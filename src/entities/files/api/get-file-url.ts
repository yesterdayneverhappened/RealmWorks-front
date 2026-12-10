import { apiClient } from "@/shared/api/client";

const URL_TTL_MS = 10 * 60 * 1000;

const urls = new Map<string, { url: string; expiresAt: number }>();

export async function getFileUrl(key: string): Promise<string> {
  const cached = urls.get(key);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.url;
  }

  const { data } = await apiClient.get<{ url: string }>("/files/url", {
    params: { key },
  });

  urls.set(key, { url: data.url, expiresAt: Date.now() + URL_TTL_MS });

  return data.url;
}
