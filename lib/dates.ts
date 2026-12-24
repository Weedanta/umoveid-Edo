import { formatInTimeZone, fromZonedTime, toZonedTime } from "date-fns-tz";
import { differenceInMinutes, addDays, startOfDay, isSameDay } from "date-fns";

/** Every customer-facing time is Bali local time. PRD 15. */
export const WITA = "Asia/Makassar";

export function toWita(value: string | Date) {
  return toZonedTime(typeof value === "string" ? new Date(value) : value, WITA);
}

export function fmt(value: string | Date, pattern: string, locale?: Locale) {
  void locale;
  return formatInTimeZone(
    typeof value === "string" ? new Date(value) : value,
    WITA,
    pattern,
  );
}

type Locale = "en" | "id";

const MONTHS: Record<Locale, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
};

/** "12 Sep 2026, 10:00" in the active language. */
export function fmtDateTime(value: string | Date, locale: Locale = "en") {
  const d = toWita(value);
  const day = d.getDate();
  const month = MONTHS[locale][d.getMonth()];
  const year = d.getFullYear();
  const time = formatInTimeZone(
    typeof value === "string" ? new Date(value) : value,
    WITA,
    "HH:mm",
  );
  return `${day} ${month} ${year}, ${time}`;
}

export function fmtDate(value: string | Date, locale: Locale = "en") {
  const d = toWita(value);
  return `${d.getDate()} ${MONTHS[locale][d.getMonth()]} ${d.getFullYear()}`;
}

export function monthLabel(year: number, monthIndex: number, locale: Locale = "en") {
  const long: Record<Locale, string[]> = {
    en: ["January", "February", "March", "April", "May", "June", "July",
      "August", "September", "October", "November", "December"],
    id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
      "Agustus", "September", "Oktober", "November", "Desember"],
  };
  return `${long[locale][monthIndex]} ${year}`;
}

/**
 * Rental days. A rental is billed per started 24-hour block, with a
 * 3-hour grace window before the next day ticks over.
 */
export function rentalDays(startISO: string, endISO: string) {
  const minutes = differenceInMinutes(new Date(endISO), new Date(startISO));
  if (minutes <= 0) return 0;
  const GRACE = 180;
  return Math.max(1, Math.ceil((minutes - GRACE) / (60 * 24)));
}

export function rangesOverlap(
  aStart: string | Date,
  aEnd: string | Date,
  bStart: string | Date,
  bEnd: string | Date,
) {
  return new Date(aStart) < new Date(bEnd) && new Date(bStart) < new Date(aEnd);
}

export { addDays, startOfDay, isSameDay };

/** Value for a datetime-local input, expressed in WITA. */
export function toLocalInput(value: string | Date) {
  return formatInTimeZone(
    typeof value === "string" ? new Date(value) : value,
    WITA,
    "yyyy-MM-dd'T'HH:mm",
  );
}

/**
 * The inverse of `toLocalInput`: reads a datetime-local string as Bali
 * time and returns the matching UTC instant.
 *
 * This pairing is the whole timezone contract of the app. A bare
 * `new Date("2026-08-27T10:00")` is interpreted in whatever zone the
 * machine happens to sit in, so a Vercel box in Singapore and a laptop
 * in Jakarta disagree by an hour about when the customer wants the car.
 * Every datetime-local value crossing into the domain goes through here
 * first, and everything stored is UTC.
 */
export function fromWitaInput(value: string): string {
  return fromZonedTime(value, WITA).toISOString();
}

const WITA_INPUT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** True for a well-formed datetime-local string that names a real moment. */
export function isWitaInput(value: string) {
  return WITA_INPUT.test(value) && !Number.isNaN(fromZonedTime(value, WITA).getTime());
}

/**
 * A rental window read from a URL, or null when it cannot be rented.
 *
 * Links get edited, truncated and reopened weeks later. A malformed
 * date, a return before the collection and a window that already
 * started all mean the same thing here: ask for the dates again.
 */
export function readRentalWindow(from?: string, to?: string) {
  if (!from || !to || !isWitaInput(from) || !isWitaInput(to)) return null;

  const start = new Date(fromWitaInput(from)).getTime();
  const end = new Date(fromWitaInput(to)).getTime();
  return end > start && start > Date.now() ? { from, to } : null;
}

/**
 * A datetime-local string for `hour` o'clock Bali time, `daysFromNow`
 * days out.
 *
 * The naive version of this is `new Date(); d.setHours(10)`, which sets
 * ten o'clock in whatever zone the machine runs in. On a Vercel box in
 * UTC that becomes 18:00 in Bali. Building the string from the WITA
 * calendar date and a literal hour keeps the default range meaning what
 * it says regardless of where the code executes.
 */
export function witaInputAt(daysFromNow: number, hour: number): string {
  const target = new Date(Date.now() + daysFromNow * 86_400_000);
  const datePart = formatInTimeZone(target, WITA, "yyyy-MM-dd");
  return `${datePart}T${String(hour).padStart(2, "0")}:00`;
}
