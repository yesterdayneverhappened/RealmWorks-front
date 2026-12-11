import type { Build } from "../types/build";

function isStorageKey(key: string | undefined): key is string {
  return key !== undefined && key !== "" && !/^https?:\/\//.test(key);
}

export async function resolveBuildCovers(
  builds: Build[],
  getUrl: (key: string) => Promise<string>,
): Promise<Build[]> {
  const keys = [
    ...new Set(builds.map((build) => build.photos[0]).filter(isStorageKey)),
  ];
  const urls = new Map<string, string>();

  await Promise.all(
    keys.map(async (key) => {
      try {
        urls.set(key, await getUrl(key));
      } catch {
        // A missing file keeps the colored cover.
      }
    }),
  );

  return builds.map((build) => {
    const key = build.photos[0];
    const url = key ? urls.get(key) : undefined;

    if (!url) {
      return build;
    }

    return {
      ...build,
      photos: [url, ...build.photos.slice(1)],
    };
  });
}
