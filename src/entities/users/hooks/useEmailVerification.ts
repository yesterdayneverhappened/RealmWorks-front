"use client";

import { useQuery } from "@tanstack/react-query";
import { getVerification } from "../api/email-verification";

export const emailVerificationQueryKey = (id: string) => [
  "email-verification",
  id,
];

export function useEmailVerification(id: string) {
  return useQuery({
    queryKey: emailVerificationQueryKey(id),
    queryFn: () => getVerification(id),
    enabled: !!id,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
