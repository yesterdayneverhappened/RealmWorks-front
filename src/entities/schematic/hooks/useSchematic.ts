"use client";

import { useQuery } from "@tanstack/react-query";
import { getSchematic } from "../api/get-schematic";

export function useSchematic(buildId: string, enabled = true) {
  return useQuery({
    queryKey: ["schematic", buildId],
    queryFn: () => getSchematic(buildId),
    enabled,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 10 * 60 * 1000,
    retry: 1,
    structuralSharing: false,
    refetchOnWindowFocus: false,
  });
}
