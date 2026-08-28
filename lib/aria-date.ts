import { parseDate, today, type CalendarDate } from "@internationalized/date";
import { WITA } from "@/lib/dates";

/**
 * Bridge between the app's WITA `datetime-local` strings and the
 * CalendarDate values react-aria works in.
 *
 * The domain contract is unchanged: everything crossing into pricing or
 * availability is still a `yyyy-MM-ddTHH:mm` string read as Bali time by
 * `fromWitaInput`. This module only splits that string apart for the
 * picker and puts it back together afterwards, so swapping the calendar
 * library never touches the timezone logic.
 */

/** Today in Bali, not in whatever zone the browser happens to sit in. */
export function witaToday(): CalendarDate {
  return today(WITA);
}

/** Split `2026-08-27T10:00` into its calendar date and its hour. */
export function splitWitaInput(value: string) {
  const [datePart, timePart = "10:00"] = value.split("T");
  return { date: parseDate(datePart), hour: Number(timePart.slice(0, 2)) };
}

/** The inverse of `splitWitaInput`. */
export function joinWitaInput(date: CalendarDate, hour: number) {
  return `${date.toString()}T${String(hour).padStart(2, "0")}:00`;
}

/**
 * Whole days from `a` to `b`. Negative when b is earlier.
 *
 * `compare` is calendar aware, so this stays correct across month and
 * year boundaries without any arithmetic on milliseconds.
 */
export function daysBetween(a: CalendarDate, b: CalendarDate) {
  return b.compare(a);
}
