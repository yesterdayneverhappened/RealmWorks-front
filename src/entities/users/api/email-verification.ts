import { isAxiosError } from "axios";
import { apiClient } from "@/shared/api/client";
import { API_BASE_URL } from "@/shared/api/config";
import type {
  ResentVerification,
  TokenPair,
  VerificationChallenge,
} from "../types/auth";

export async function getVerification(
  id: string,
): Promise<VerificationChallenge> {
  const { data } = await apiClient.get<VerificationChallenge>(
    `/auth/verification/${id}`,
  );

  return data;
}

export async function submitVerification(
  id: string,
  order: string[],
): Promise<TokenPair> {
  const { data } = await apiClient.post<TokenPair>(
    `/auth/verification/${id}`,
    { order },
  );

  return data;
}

export async function resendVerification(
  id: string,
): Promise<ResentVerification> {
  const { data } = await apiClient.post<ResentVerification>(
    `/auth/verification/${id}/resend`,
  );

  return data;
}

export function getVerificationBlockIconUrl(blockId: string) {
  return `${API_BASE_URL}/auth/verification/blocks/${blockId}.svg`;
}

interface VerificationErrorBody {
  code?: string;
  verificationId?: string;
  attemptsLeft?: number;
  resendAvailableAt?: string;
}

export function getVerificationError(error: unknown) {
  if (!isAxiosError<VerificationErrorBody>(error)) {
    return null;
  }

  const body = error.response?.data;

  return typeof body?.code === "string" ? { ...body, code: body.code } : null;
}
