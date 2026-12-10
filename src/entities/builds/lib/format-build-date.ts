const buildDateFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatBuildDate(iso: string): string {
  return buildDateFormat.format(new Date(iso));
}
