export const LOCALES = ["en", "ru"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "locale";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** BCP 47 tags for `Intl` formatters. */
export const LOCALE_TAGS: Record<Locale, string> = {
  en: "en-US",
  ru: "ru-RU",
};

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
};

/** Countries whose visitors get the Russian version unless they pick another language. */
const RUSSIAN_COUNTRIES = new Set(["RU", "BY", "KZ", "KG", "TJ", "UZ", "TM", "AM", "AZ", "MD"]);
const RUSSIAN_LANGUAGES = new Set(["ru", "be", "kk", "ky", "tg"]);

/** Headers set by common CDNs and hosts with the visitor's ISO country code. */
export const COUNTRY_HEADERS = ["x-vercel-ip-country", "cf-ipcountry", "x-country-code"];

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && (LOCALES as readonly string[]).includes(value);

function languagesByPreference(acceptLanguage: string): string[] {
  return acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag, ...options] = part.trim().split(";");
      const quality = options.find((option) => option.trim().startsWith("q="));
      return {
        base: tag.trim().toLowerCase().split("-")[0],
        q: quality ? Number(quality.trim().slice(2)) || 0 : 1,
        index,
      };
    })
    .filter((item) => item.base && item.base !== "*" && item.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)
    .map((item) => item.base);
}

/** Picks the locale from the visitor's region first, then from the browser languages. */
export function detectLocale(country: string | null, acceptLanguage: string | null): Locale {
  if (country && RUSSIAN_COUNTRIES.has(country.toUpperCase())) {
    return "ru";
  }

  for (const language of languagesByPreference(acceptLanguage ?? "")) {
    if (RUSSIAN_LANGUAGES.has(language)) return "ru";
    if (isLocale(language)) return language;
  }

  return DEFAULT_LOCALE;
}

export type Localized<T> = Record<Locale, T>;

/** Groups the dictionaries of one module; every locale must match the English shape. */
export const defineLabels = <T>(labels: { en: T } & Record<Exclude<Locale, "en">, NoInfer<T>>) =>
  labels as Localized<T>;

/** Russian plural form: 1 блок, 2 блока, 5 блоков. */
export function pluralRu(count: number, one: string, few: string, many: string): string {
  const mod10 = Math.abs(count) % 10;
  const mod100 = Math.abs(count) % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
