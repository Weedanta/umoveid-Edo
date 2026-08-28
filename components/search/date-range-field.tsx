"use client";

import { useState } from "react";
import { ArrowRight, CalendarRange } from "lucide-react";
import type { CalendarDate } from "@internationalized/date";
import type { DateValue } from "react-aria-components";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
}

/**
 * One field for the whole rental window.
 *
 * This replaces the pair of `datetime-local` inputs the widget used to
 * carry. Those handed the entire interaction to the browser, which meant
 * a different picker on every platform, no way to show a fully booked
 * day, and no way to show the visitor what they were being charged for.
 *
 * Collapsing both ends into one control also makes the day count
 * visible while choosing, which is the number the price is built from.
 */
export function DateRangeField({
  locale,
  from,
  to,
  onChange,
  unavailable,
  className,
}: DateRangeFieldProps) {
  const [open, setOpen] = useState(false);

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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "hover:bg-accent/40 data-[state=open]:bg-accent/40 group/dates w-full rounded-xl px-3.5 py-2 text-left transition-colors",
            className,
          )}
        >
          <span className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase">
            <CalendarRange className="text-primary size-3.5" aria-hidden />
            {t(locale, { en: "Dates", id: "Tanggal" })}
          </span>

          <span className="mt-1 flex h-9 items-center gap-2.5 text-sm">
            <Edge date={start.date} hour={start.hour} locale={locale} />
            <ArrowRight
              className="text-muted-foreground size-3.5 shrink-0"
              aria-hidden
            />
            <Edge date={end.date} hour={end.hour} locale={locale} />
            <span className="text-muted-foreground ml-auto hidden shrink-0 text-xs sm:block">
              {nights} {t(locale, { en: "days", id: "hari" })}
            </span>
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto p-5">
        <RangeCalendar
          locale={locale}
          minValue={witaToday()}
          value={{ start: start.date, end: end.date }}
          onChange={setRange}
          isDateUnavailable={
            unavailable
              ? (date) => unavailable.has(date.toString())
              : undefined
          }
        />

        <div className="border-border mt-5 flex flex-wrap items-end gap-4 border-t pt-5">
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
          <p className="text-muted-foreground ml-auto pb-2 text-xs">
            {t(locale, {
              en: "All times are Bali local time.",
              id: "Semua waktu mengikuti waktu Bali.",
            })}
          </p>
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
      <span className="text-muted-foreground mb-1.5 block text-[11px] font-semibold tracking-[0.14em] uppercase">
        {label}
      </span>
      <Select
        value={String(value).padStart(2, "0")}
        onValueChange={(v) => onChange(Number(v))}
      >
        <SelectTrigger className="tnum h-10 w-28">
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
