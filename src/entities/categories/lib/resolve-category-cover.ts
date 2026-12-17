export async function resolveCategoryCover(
  key: string | null,
  getUrl: (key: string) => Promise<string>,
): Promise<string | null> {
  if (!key) {
    return null;
  }

  if (/^https?:\/\//.test(key)) {
    return key;
  }

  try {
    return await getUrl(key);
  } catch {
    return null;
  }
}
