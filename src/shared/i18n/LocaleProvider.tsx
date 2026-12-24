"use client";

import { createContext, useContext } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_TAGS,
  LOCALES,
  type Locale,
  type Localized,
} from "./config";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);

export function useLabels<T>(labels: Localized<T>): T {
  return labels[useLocale()];
}

const numberFormats = Object.fromEntries(
  LOCALES.map((locale) => [locale, new Intl.NumberFormat(LOCALE_TAGS[locale])]),
) as Record<Locale, Intl.NumberFormat>;

export const useNumberFormat = () => numberFormats[useLocale()];
