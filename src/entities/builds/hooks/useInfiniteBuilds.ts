"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type { BuildSort } from "@/entities/builds/types/build";
import { getFileUrl } from "@/entities/files/api/get-file-url";
import { getBuilds } from "../api/get-builds";
import { BUILDS_PAGE_SIZE } from "../constants/pagination";
import { resolveBuildCovers } from "../lib/resolve-build-covers";

interface UseInfiniteBuildsOptions {
  startPage: number;
  enabled: boolean;
  search?: string;
  sort?: BuildSort;
  categoryId?: string;
  tags?: string;
}

export function useInfiniteBuilds({
  startPage,
  enabled,
  search,
  sort,
  categoryId,
  tags,
}: UseInfiniteBuildsOptions) {
  return useInfiniteQuery({
    queryKey: [
      "builds",
      "feed",
      { startPage, limit: BUILDS_PAGE_SIZE, search, sort, categoryId, tags },
    ],
    queryFn: async ({ pageParam }) => {
      const page = await getBuilds({
        page: pageParam,
        limit: BUILDS_PAGE_SIZE,
        search: search || undefined,
        sort,
        categoryId,
        tags: tags || undefined,
      });

      return {
        ...page,
        data: await resolveBuildCovers(page.data, getFileUrl),
      };
    },
    initialPageParam: startPage,
    getNextPageParam: ({ meta }) =>
      meta.hasNextPage ? meta.page + 1 : undefined,
    staleTime: 60_000,
    enabled,
  });
}
