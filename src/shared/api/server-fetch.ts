import "server-only";
import { API_BASE_URL } from "./config";

type QueryParams = Record<string, string | number | undefined>;

interface ServerFetchOptions {
  revalidate?: number | false;
}

export async function serverFetch<T>(
  path: string,
  params?: QueryParams,
  { revalidate = 60 }: ServerFetchOptions = {},
): Promise<T> {
  const url = new URL(path, API_BASE_URL);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url.toString(), {
    next: { revalidate },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}
