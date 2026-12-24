import "server-only";

import { cookies, headers } from "next/headers";
import { COUNTRY_HEADERS, detectLocale, isLocale, LOCALE_COOKIE, type Locale, type Localized } from "./config";

export async function getLocale(): Promise<Locale> {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;

  if (isLocale(stored)) {
    return stored;
  }

  const requestHeaders = await headers();
  const country = COUNTRY_HEADERS.map((name) => requestHeaders.get(name)).find(Boolean) ?? null;
  return detectLocale(country, requestHeaders.get("accept-language"));
}

export async function getLabels<T>(labels: Localized<T>): Promise<T> {
  return labels[await getLocale()];
}
