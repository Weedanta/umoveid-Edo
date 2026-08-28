"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SquareDashedMousePointer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OccupancyGrid } from "@/components/admin/occupancy-grid";
import { OccupancyLegend } from "@/components/admin/occupancy-legend";
import { OccupancyPeek, type PeekTarget } from "@/components/admin/occupancy-peek";
import { fmtDate } from "@/lib/dates";
import type {
  AvailabilityBlock, Booking, Customer, OccupancySpan, Vehicle, VehicleUnit,
} from "@/lib/types";

const WINDOW_DAYS = 35;

/**
 * Stateful wrapper around the matrix.
 *
 * Holds the visible window and the peek target so the grid itself stays
 * a rendering concern. Paging shifts by two weeks rather than a whole
 * month, because the question the admin is answering is usually "is
 * this unit free the week after next", which a hard month boundary
 * splits in half.
 */
export function CalendarBoard({
  units, vehicles, spans, bookings, blocks, customers, startISO,
}: {
  units: VehicleUnit[];
  vehicles: Vehicle[];
  spans: OccupancySpan[];
  bookings: Booking[];
  blocks: AvailabilityBlock[];
  customers: Customer[];
  startISO: string;
}) {
  const [offset, setOffset] = useState(0);
  const [peek, setPeek] = useState<PeekTarget | null>(null);
  const [selectMode, setSelectMode] = useState(false);

  const windowStart = new Date(
    new Date(startISO).getTime() + offset * 14 * 86_400_000,
  );
  const windowEnd = new Date(
    windowStart.getTime() + (WINDOW_DAYS - 1) * 86_400_000,
  );

  return (
    /* min-w-0 is load bearing: a flex item defaults to min-width auto,
       so without it the 35 column table pushes the whole admin page
       sideways instead of scrolling inside its own container. */
    <section className="min-w-0 space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="tnum text-sm font-medium">
          {fmtDate(windowStart, "en")} to {fmtDate(windowEnd, "en")}
        </p>

        <nav aria-label="Change dates" className="flex items-center gap-1.5">
          <Button
            variant={selectMode ? "default" : "outline"}
            size="sm"
            className="h-9 gap-1.5"
            onClick={() => setSelectMode((on) => !on)}
            aria-pressed={selectMode}
          >
            <SquareDashedMousePointer className="size-3.5" aria-hidden />
            {selectMode ? "Selecting" : "Block dates"}
          </Button>

          <span aria-hidden className="bg-border mx-1 h-6 w-px" />

          <Button
            variant="outline"
            size="icon"
            className="size-9"
            onClick={() => setOffset((o) => o - 1)}
            aria-label="Previous two weeks"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5"
            onClick={() => setOffset(0)}
            disabled={offset === 0}
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-9"
            onClick={() => setOffset((o) => o + 1)}
            aria-label="Next two weeks"
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </nav>
      </header>

      <OccupancyGrid
        units={units}
        vehicles={vehicles}
        spans={spans}
        startISO={windowStart.toISOString()}
        days={WINDOW_DAYS}
        selectMode={selectMode}
        onInspect={(refId, kind) => setPeek({ refId, kind })}
      />

      <OccupancyLegend />

      <OccupancyPeek
        target={peek}
        bookings={bookings}
        blocks={blocks}
        customers={customers}
        onClose={() => setPeek(null)}
      />
    </section>
  );
}
