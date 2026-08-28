/**
 * Turns availability spans into a unit-by-day matrix.
 *
 * Kept out of the calendar component on purpose: the rules for which
 * colour a cell gets are business logic, not layout, and they are far
 * easier to reason about (and to test) as a pure function over dates
 * than as conditionals buried in JSX.
 */

import { toWita } from "@/lib/dates";
import type { OccupancySpan, VehicleUnit, Vehicle } from "@/lib/types";

/** What a single day of a single unit looks like. */
export type CellState = "free" | "confirmed" | "ongoing" | "hold" | "blocked";

export interface Cell {
  state: CellState;
  /** id of the booking or availability_block occupying this day. */
  refId?: string;
  kind?: "booking" | "block";
  /** True on the first day of a span, used to anchor the label. */
  isStart?: boolean;
  isEnd?: boolean;
}

export interface MatrixRow {
  unit: VehicleUnit;
  label: string;
  cells: Cell[];
}

export interface DayColumn {
  iso: string;
  dayOfMonth: number;
  weekday: number;
  isToday: boolean;
  isWeekend: boolean;
  /** Set only on the first column of each month, to anchor the header. */
  monthLabel?: { year: number; month: number };
}

/** Midnight-to-midnight window for day `offset` after `start`. */
function dayBounds(start: Date, offset: number) {
  const from = new Date(start);
  from.setDate(from.getDate() + offset);
  from.setHours(0, 0, 0, 0);
  const to = new Date(from);
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

/**
 * A booking that is `pending` still holds the unit, but it holds it
 * provisionally. Showing it in the same colour as a confirmed booking
 * would hide the one thing the admin most needs to act on.
 */
function stateFor(span: OccupancySpan): CellState {
  if (span.kind === "block") return "blocked";
  if (span.status === "pending") return "hold";
  if (span.status === "ongoing") return "ongoing";
  return "confirmed";
}

export function buildDayColumns(start: Date, days: number): DayColumn[] {
  const todayKey = new Date().setHours(0, 0, 0, 0);
  let lastMonth = -1;

  return Array.from({ length: days }, (_, i) => {
    const { from } = dayBounds(start, i);
    const wita = toWita(from);
    const month = wita.getMonth();
    const isNewMonth = month !== lastMonth;
    lastMonth = month;

    return {
      iso: from.toISOString(),
      dayOfMonth: wita.getDate(),
      weekday: wita.getDay(),
      isToday: from.setHours(0, 0, 0, 0) === todayKey,
      isWeekend: wita.getDay() === 0 || wita.getDay() === 6,
      monthLabel: isNewMonth
        ? { year: wita.getFullYear(), month }
        : undefined,
    };
  });
}

export function buildMatrix(
  units: VehicleUnit[],
  vehicles: Vehicle[],
  spans: OccupancySpan[],
  start: Date,
  days: number,
): MatrixRow[] {
  return units.map((unit) => {
    const vehicle = vehicles.find((v) => v.id === unit.vehicle_id);
    const mine = spans.filter((s) => s.unit_id === unit.id);

    const cells: Cell[] = Array.from({ length: days }, (_, i) => {
      const { from, to } = dayBounds(start, i);

      const hit = mine.find(
        (s) => new Date(s.start_at) <= to && new Date(s.end_at) >= from,
      );
      if (!hit) return { state: "free" };

      return {
        state: stateFor(hit),
        refId: hit.ref_id,
        kind: hit.kind,
        isStart: new Date(hit.start_at) >= from && new Date(hit.start_at) <= to,
        isEnd: new Date(hit.end_at) >= from && new Date(hit.end_at) <= to,
      };
    });

    return {
      unit,
      label: vehicle ? `${vehicle.brand} ${vehicle.model}` : unit.plate_number,
      cells,
    };
  });
}

/** Tailwind classes per state. Colour never carries meaning alone: the
 *  legend names every state and each cell gets a title attribute. */
export const CELL_STYLE: Record<CellState, string> = {
  free: "bg-transparent hover:bg-primary/10",
  confirmed: "bg-primary/70 hover:bg-primary/80",
  ongoing: "bg-info/60 hover:bg-info/70",
  hold: "bg-warn/55 hover:bg-warn/70",
  blocked:
    "bg-[repeating-linear-gradient(45deg,var(--color-ink-600)_0,var(--color-ink-600)_3px,transparent_3px,transparent_7px)]",
};

export const CELL_LABEL: Record<CellState, string> = {
  free: "Available",
  confirmed: "Confirmed booking",
  ongoing: "On the road",
  hold: "Hold, awaiting confirmation",
  blocked: "Blocked",
};
