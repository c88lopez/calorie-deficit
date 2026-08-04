/**
 * The user's local calendar day for a given instant.
 *
 * Every daily aggregate (budget, totals, weigh-ins) is keyed by this value, so
 * it must be derived from the user's timezone, never the server's.
 */
export function localDayKey(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
