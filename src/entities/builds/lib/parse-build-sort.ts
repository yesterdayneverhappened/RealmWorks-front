import type { BuildSort } from "../types/build";

const BUILD_SORTS: BuildSort[] = [
  "newest",
  "oldest",
  "popular",
  "unpopular",
  "downloads",
];

export function parseBuildSort(value: string | undefined): BuildSort {
  return BUILD_SORTS.includes(value as BuildSort)
    ? (value as BuildSort)
    : "newest";
}
