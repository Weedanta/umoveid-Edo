"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Button as AriaButton,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  I18nProvider,
  RangeCalendar as AriaRangeCalendar,
  type DateValue,
  type RangeCalendarProps,
} from "react-aria-components";
import type { CalendarDate } from "@internationalized/date";
import { monthLabel } from "@/lib/dates";
import { useMediaQuery } from "@/lib/use-media-query";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The date range calendar the whole site books through.
 *
 * Built on react-aria-components rather than a pre-styled calendar, for
 * three reasons that matter to a rental product:
 *
 *   1. `isDateUnavailable` is a first class prop, so days with no unit
 *      left are struck through inside the picker itself. A visitor sees
 *      the constraint while choosing instead of after submitting.
 *   2. Weekday and month names come from CLDR through `I18nProvider`,
 *      so Indonesian is real Indonesian rather than a hand-kept array.
 *   3. Nothing is styled by the library, so the calendar looks like the
 *      rest of the site instead of like a calendar someone installed.
 */
export interface UmoveRangeCalendarProps
  extends Omit<RangeCalendarProps<DateValue>, "visibleDuration"> {
  locale: Locale;
  /**
   * Flags a day that is bookable but nearly gone. Rendered as a dot
   * under the number, which is the only state that needs more than the
   * cell background to say what it means.
   */
  isDateLow?: (date: CalendarDate) => boolean;
}

export function RangeCalendar({
  locale,
  className,
  isDateLow,
  ...props
}: UmoveRangeCalendarProps) {
  /* Two months side by side is the point of a range picker: most of the
     bookings on this site straddle a month boundary. A phone gets one,
     and the navigation steps by one to match. */
  const wide = useMediaQuery("(min-width: 768px)");
  const months = wide ? 2 : 1;

  return (
    <I18nProvider locale={locale === "id" ? "id-ID" : "en-GB"}>
      <AriaRangeCalendar
        {...props}
        visibleDuration={{ months }}
        className={cn("w-full select-none md:w-fit", className)}
      >
        {({ state }) => {
          const first = state.visibleRange.start as CalendarDate;

          return (
            <>
              <header className="mb-5 flex items-center justify-between gap-4">
                <NavButton slot="previous" locale={locale}>
                  <ChevronLeft className="size-4" aria-hidden />
                </NavButton>

                <div className="flex flex-1 justify-around">
                  {Array.from({ length: months }, (_, i) => {
                    const month = first.add({ months: i });
                    return (
                      <h3
                        key={i}
                        className="font-display text-sm font-semibold tracking-tight"
                      >
                        {monthLabel(month.year, month.month - 1, locale)}
                      </h3>
                    );
                  })}
                </div>

                <NavButton slot="next" locale={locale}>
                  <ChevronRight className="size-4" aria-hidden />
                </NavButton>
              </header>

              <div className="flex gap-7 md:gap-7">
                {Array.from({ length: months }, (_, i) => (
                  <MonthGrid key={i} offsetMonths={i} isDateLow={isDateLow} />
                ))}
              </div>
            </>
          );
        }}
      </AriaRangeCalendar>
    </I18nProvider>
  );
}

function NavButton({
  slot,
  locale,
  children,
}: {
  slot: "previous" | "next";
  locale: Locale;
  children: React.ReactNode;
}) {
  const label =
    slot === "previous"
      ? locale === "id"
        ? "Bulan sebelumnya"
        : "Previous month"
      : locale === "id"
        ? "Bulan berikutnya"
        : "Next month";

  return (
    <AriaButton
      slot={slot}
      aria-label={label}
      className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-11 shrink-0 place-items-center rounded-lg md:size-9 outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-30 data-[focus-visible]:ring-2 data-[focus-visible]:ring-[var(--ring)]"
    >
      {children}
    </AriaButton>
  );
}

function MonthGrid({
  offsetMonths,
  isDateLow,
}: {
  offsetMonths: number;
  isDateLow?: (date: CalendarDate) => boolean;
}) {
  return (
    <CalendarGrid
      offset={{ months: offsetMonths }}
      weekdayStyle="short"
      className="w-full table-fixed border-separate border-spacing-y-1 md:w-[17rem]"
    >
      <CalendarGridHeader>
        {(day) => (
          <CalendarHeaderCell className="text-muted-foreground pb-2 text-[11px] font-medium">
            {day}
          </CalendarHeaderCell>
        )}
      </CalendarGridHeader>

      <CalendarGridBody>
        {(date) => <DayCell date={date} isLow={isDateLow?.(date) ?? false} />}
      </CalendarGridBody>
    </CalendarGrid>
  );
}

/**
 * One day.
 *
 * The endpoints of a range get the accent and a rounded outer edge, the
 * days between get a flat surface with square corners, and the join
 * between them is what makes a range read as one object rather than as
 * twelve separately selected days.
 */
function DayCell({ date, isLow }: { date: CalendarDate; isLow: boolean }) {
  return (
    <CalendarCell
      date={date}
      className={({
        isSelected,
        isSelectionStart,
        isSelectionEnd,
        isUnavailable,
        isDisabled,
        isOutsideMonth,
        isFocusVisible,
        isToday,
      }) =>
        cn(
          "tnum relative grid h-11 w-full cursor-pointer place-items-center text-sm outline-none transition-colors md:h-10 md:w-10",
          isOutsideMonth && "invisible",

          /* unselected */
          !isSelected && "hover:bg-accent rounded-[10px]",
          !isSelected && isToday && "ring-border ring-1 ring-inset",

          /* the body of the range */
          isSelected &&
            !isSelectionStart &&
            !isSelectionEnd &&
            "bg-secondary text-foreground rounded-none",

          /* the two ends */
          (isSelectionStart || isSelectionEnd) &&
            "bg-primary text-primary-foreground font-semibold",
          isSelectionStart && "rounded-l-[10px]",
          isSelectionEnd && "rounded-r-[10px]",

          /* fully booked: still focusable, so it keeps 4.5:1 */
          isUnavailable &&
            "text-muted-foreground cursor-not-allowed line-through hover:bg-transparent",

          /* before today, or outside the bookable window */
          isDisabled && !isUnavailable && "text-muted-foreground/30 cursor-default hover:bg-transparent",

          isFocusVisible && "ring-ring ring-offset-background z-10 ring-2 ring-offset-2",
        )
      }
    >
      {({ formattedDate, isSelected }) => (
        <>
          {formattedDate}
          {isLow && !isSelected && (
            <span
              aria-hidden
              className="bg-warn absolute bottom-1 size-1 rounded-full"
            />
          )}
        </>
      )}
    </CalendarCell>
  );
}
