import { LOCALE_TAGS, type Locale } from "@/shared/i18n/config";

const buildDateFormats = new Map<Locale, Intl.DateTimeFormat>();

export function formatBuildDate(iso: string, locale: Locale): string {
  let format = buildDateFormats.get(locale);

  if (!format) {
    format = new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
    buildDateFormats.set(locale, format);
  }

  return format.format(new Date(iso));
}
