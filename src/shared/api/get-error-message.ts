import { isAxiosError } from "axios";

function readMessage(message: unknown) {
  if (typeof message === "string" && message.trim()) {
    return message;
  }

  if (Array.isArray(message)) {
    const first = message.find(
      (item) => typeof item === "string" && item.trim(),
    );

    return typeof first === "string" ? first : null;
  }

  return null;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: unknown }>(error)) {
    return (
      readMessage(error.response?.data?.message) ?? error.message ?? fallback
    );
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
}
