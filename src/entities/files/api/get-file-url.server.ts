import "server-only";
import { serverFetch } from "@/shared/api/server-fetch";

export async function getFileUrlOnServer(key: string): Promise<string> {
  const { url } = await serverFetch<{ url: string }>(
    "/files/url",
    { key },
    { revalidate: 600 },
  );

  return url;
}
