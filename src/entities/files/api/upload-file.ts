import { apiClient } from "@/shared/api/client";

async function uploadFile(path: string, file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);

  const { data } = await apiClient.post<{ key: string }>(path, body);

  return data.key;
}

export function uploadImage(file: File): Promise<string> {
  return uploadFile("/files/image", file);
}

export function uploadSchematic(file: File): Promise<string> {
  return uploadFile("/files/schematic", file);
}
