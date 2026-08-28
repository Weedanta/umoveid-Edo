"use client";

import { useMemo } from "react";
import { parseDate } from "@internationalized/date";
import { RangeCalendar } from "@/components/ui/range-calendar";
import { witaToday } from "@/lib/aria-date";
import { fmt } from "@/lib/dates";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { DayState } from "@/lib/availability";

export interface CalendarDay {
  date: string;
  free: number;
  total: number;
  state: DayState;
}

/**
 * Sixty-day availability calendar. PRD DU-06.
 *
 * Rendered from the same engine the search page uses, so the grid
 * cannot drift from what a search actually returns.
 *
 * It now sits on the same react-aria calendar the booking picker uses.
 * Before, this page drew its own month grid by hand and the picker was
 * a native browser control, which meant a visitor met two different
 * calendars on the way to one booking. Days with nothing left are
 * struck through, days down to the last unit carry a dot, and everything
 * else is simply open.
 */
export function AvailabilityCalendar({
  days,
  locale,
}: {
  days: CalendarDay[];
  locale: Locale;
}) {
  /* Keyed by `yyyy-MM-dd` in Bali time, which is the same string the
     calendar hands back from `date.toString()`. */
  const states = useMemo(() => {
    const map = new Map<string, DayState>();
    for (const day of days) map.set(fmt(day.date, "yyyy-MM-dd"), day.state);
    return map;
  }, [days]);

  const last = days.at(-1);

  return (
    <div className="space-y-6">
      <RangeCalendar
        locale={locale}
        isReadOnly
        aria-label={t(locale, {
          en: "Availability for the next sixty days",
          id: "Ketersediaan untuk enam puluh hari ke depan",
        })}
        minValue={witaToday()}
        maxValue={last ? parseDate(fmt(last.date, "yyyy-MM-dd")) : undefined}
        isDateUnavailable={(date) => states.get(date.toString()) === "full"}
        isDateLow={(date) => states.get(date.toString()) === "limited"}
      />

      <div className="text-muted-foreground border-border flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-xs">
        <Key swatch="bg-secondary">
          {t(locale, { en: "Available", id: "Tersedia" })}
        </Key>
        <Key swatch="bg-warn">
          {t(locale, { en: "Last unit", id: "Sisa satu unit" })}
        </Key>
        <Key struck>
          {t(locale, { en: "Fully booked", id: "Penuh" })}
        </Key>
      </div>
    </div>
  );
}

function Key({
  swatch,
  struck = false,
  children,
}: {
  swatch?: string;
  struck?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className="flex items-center gap-1.5">
      {struck ? (
        <span aria-hidden className="tnum text-muted-foreground line-through">
          00
        </span>
      ) : (
        <span aria-hidden className={cn("size-2.5 rounded-full", swatch)} />
      )}
      {children}
    </span>
  );
}
