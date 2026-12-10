function isStorageKey(key: string): boolean {
  return Boolean(key) && !/^https?:\/\//.test(key);
}

export function displayUrl(
  value: string,
  urls: Map<string, string>,
): string | null {
  if (/^https?:\/\//.test(value)) {
    return value;
  }

  return urls.get(value) ?? null;
}

export async function resolveStorageUrls(
  keys: string[],
  getUrl: (key: string) => Promise<string>,
): Promise<Map<string, string>> {
  const unique = [...new Set(keys.filter(isStorageKey))];
  const urls = new Map<string, string>();

  await Promise.all(
    unique.map(async (key) => {
      try {
        urls.set(key, await getUrl(key));
      } catch {
        // A missing file is omitted from the gallery.
      }
    }),
  );

  return urls;
}
