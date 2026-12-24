"use client";

import { useState } from "react";
import { ArrowRight, CalendarRange } from "lucide-react";
import type { CalendarDate } from "@internationalized/date";
import type { DateValue } from "react-aria-components";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RangeCalendar } from "@/components/ui/range-calendar";
import {
  daysBetween,
  joinWitaInput,
  splitWitaInput,
  witaToday,
} from "@/lib/aria-date";
import { fmtDate } from "@/lib/dates";
import { t, type Locale } from "@/lib/i18n";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));

interface DateRangeFieldProps {
  locale: Locale;
  /** WITA `yyyy-MM-ddTHH:mm` strings, the same contract as the old inputs. */
  from: string;
  to: string;
  onChange: (next: { from: string; to: string }) => void;
  /** Days with nothing left, as `yyyy-MM-dd`. Struck through in the grid. */
  unavailable?: ReadonlySet<string>;
  className?: string;
  /** Overrides the "Dates" caption above the trigger. */
  label?: string;
}

/**
 * One field for the whole rental window. The only date control on the
 * site: search, the fleet quote builder and booking step one all use it.
 *
 * This replaces the pairs of `datetime-local` inputs the site used to
 * carry. Those handed the entire interaction to the browser, which meant
 * a different picker on every platform, no way to show a fully booked
 * day, and no way to show the visitor what they were being charged for.
 *
 * Collapsing both ends into one control also makes the day count
 * visible while choosing, which is the number the price is built from.
 *
 * On a phone the panel is a bottom sheet rather than a popover. A
 * popover anchors to its trigger and sizes to its content, which on a
 * 390px screen puts half the calendar past the right edge, the hour
 * pickers were being cut off mid-word. A sheet is the width of the
 * device by construction, so nothing can fall outside it.
 */
export function DateRangeField({
  locale,
  from,
  to,
  onChange,
  unavailable,
  className,
  label,
}: DateRangeFieldProps) {
  const [open, setOpen] = useState(false);
  /* Height matters as much as width here. The two-month grid plus the
     hour pickers needs about 500px, so a 1366x768 laptop, the single
     most common desktop size, has nowhere to put an anchored popover
     and used to hang it off the top of the screen. Anything shorter
     than the panel gets the sheet, which is the better panel anyway. */
  const wide = useMediaQuery("(min-width: 768px) and (min-height: 820px)");

  const start = splitWitaInput(from);
  const end = splitWitaInput(to);
  const nights = Math.max(1, daysBetween(start.date, end.date));

  function setRange(range: { start: DateValue; end: DateValue } | null) {
    if (!range) return;
    onChange({
      from: joinWitaInput(range.start as CalendarDate, start.hour),
      to: joinWitaInput(range.end as CalendarDate, end.hour),
    });
  }

  function setHour(edge: "from" | "to", hour: number) {
    onChange({
      from: edge === "from" ? joinWitaInput(start.date, hour) : from,
      to: edge === "to" ? joinWitaInput(end.date, hour) : to,
    });
  }

  const trigger = (
    <button
      type="button"
      className={cn(
        "hover:bg-accent/40 data-[state=open]:bg-accent/40 group/dates w-full rounded-xl px-3.5 py-2 text-left transition-colors",
        className,
      )}
    >
      <span className="text-muted-foreground flex items-center gap-1.5 text-[13px] font-medium">
        <CalendarRange className="text-primary size-3.5" aria-hidden />
        {label ?? t(locale, { en: "Dates", id: "Tanggal" })}
      </span>

      <span className="mt-1 flex h-9 items-center gap-2.5 text-sm">
        <Edge date={start.date} hour={start.hour} locale={locale} />
        <ArrowRight
          className="text-muted-foreground size-3.5 shrink-0"
          aria-hidden
        />
        <Edge date={end.date} hour={end.hour} locale={locale} />
        <span className="text-muted-foreground ml-auto shrink-0 text-xs">
          {nights} {t(locale, { en: nights === 1 ? "day" : "days", id: "hari" })}
        </span>
      </span>
    </button>
  );

  const calendar = (
    <RangeCalendar
      locale={locale}
      minValue={witaToday()}
      value={{ start: start.date, end: end.date }}
      onChange={setRange}
      isDateUnavailable={
        unavailable ? (date) => unavailable.has(date.toString()) : undefined
      }
    />
  );

  const hours = (
    <div className="border-border mt-5 grid grid-cols-2 gap-3 border-t pt-5 md:flex md:flex-wrap md:items-end md:gap-4">
      <HourPicker
        label={t(locale, { en: "Pick-up time", id: "Jam ambil" })}
        value={start.hour}
        onChange={(h) => setHour("from", h)}
      />
      <HourPicker
        label={t(locale, { en: "Return time", id: "Jam kembali" })}
        value={end.hour}
        onChange={(h) => setHour("to", h)}
      />
      <p className="text-muted-foreground col-span-2 text-xs md:ml-auto md:pb-2">
        {t(locale, {
          en: "All times are Bali local time.",
          id: "Semua waktu mengikuti waktu Bali.",
        })}
      </p>
    </div>
  );

  /* --- phones: a bottom sheet --- */
  if (!wide) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          /* A short desktop lands here too, where an edge-to-edge sheet
             would strand a 343px calendar in the middle of 1366px of
             nothing. Centring it keeps the panel the same shape on both. */
          className="mx-auto max-h-[90dvh] w-full gap-0 overflow-y-auto rounded-t-2xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-xl"
        >
          <SheetHeader className="px-0 pt-1 pb-4">
            <SheetTitle>
              {t(locale, { en: "Choose your dates", id: "Pilih tanggal" })}
            </SheetTitle>
          </SheetHeader>

          {calendar}
          {hours}

          <SheetClose asChild>
            <Button size="lg" className="mt-5 h-12 w-full">
              {t(locale, { en: "Done", id: "Selesai" })} &middot; {nights}{" "}
              {t(locale, { en: nights === 1 ? "day" : "days", id: "hari" })}
            </Button>
          </SheetClose>
        </SheetContent>
      </Sheet>
    );
  }

  /* --- desktop: anchored to the field --- */
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-5">
        {calendar}
        {hours}

        {/* The sheet has always confirmed the choice back to you. The
            popover used to just sit there until you clicked away, which
            left the day count, the number the price is built from,
            unacknowledged. */}
        <div className="mt-5 flex justify-end">
          <Button type="button" onClick={() => setOpen(false)}>
            {t(locale, { en: "Done", id: "Selesai" })} &middot; {nights}{" "}
            {t(locale, { en: nights === 1 ? "day" : "days", id: "hari" })}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** One end of the range, as a date and a time on two lines. */
function Edge({
  date,
  hour,
  locale,
}: {
  date: CalendarDate;
  hour: number;
  locale: Locale;
}) {
  return (
    <span className="min-w-0">
      <span className="tnum block truncate font-medium">
        {fmtDate(date.toString(), locale)}
      </span>
      <span className="tnum text-muted-foreground block text-xs">
        {String(hour).padStart(2, "0")}:00
      </span>
    </span>
  );
}

function HourPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (hour: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-muted-foreground mb-1.5 block text-[13px] font-medium">
        {label}
      </span>
      <Select
        value={String(value).padStart(2, "0")}
        onValueChange={(v) => onChange(Number(v))}
      >
        <SelectTrigger className="tnum h-11 w-full md:h-10 md:w-28">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-64">
          {HOURS.map((h) => (
            <SelectItem key={h} value={h} className="tnum">
              {h}:00
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
