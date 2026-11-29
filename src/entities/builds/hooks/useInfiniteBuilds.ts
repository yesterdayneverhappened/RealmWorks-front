"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { getBuilds } from "../api/get-builds";
import { BUILDS_PAGE_SIZE } from "../constants/pagination";

interface UseInfiniteBuildsOptions {
  startPage: number;
  enabled: boolean;
}

export function useInfiniteBuilds({
  startPage,
  enabled,
}: UseInfiniteBuildsOptions) {
  return useInfiniteQuery({
    queryKey: ["builds", "feed", { startPage, limit: BUILDS_PAGE_SIZE }],
    queryFn: ({ pageParam }) =>
      getBuilds({ page: pageParam, limit: BUILDS_PAGE_SIZE }),
    initialPageParam: startPage,
    getNextPageParam: ({ meta }) =>
      meta.hasNextPage ? meta.page + 1 : undefined,
    staleTime: 60_000,
    enabled,
  });
}
