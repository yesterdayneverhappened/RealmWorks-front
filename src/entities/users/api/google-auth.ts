import { API_BASE_URL } from "@/shared/api/config";

/**
 * The backend owns the OAuth handshake: the browser is redirected to it and
 * comes back to `redirectTo` once Google has issued the session.
 */
export function getGoogleAuthUrl(redirectTo = "/"): string {
  const url = new URL("/auth/google", API_BASE_URL);
  url.searchParams.set("redirect_to", redirectTo);

  return url.toString();
}
