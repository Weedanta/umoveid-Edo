"use client";

import { useMemo, useState } from "react";
import {
  buildDayColumns,
  buildMatrix,
  CELL_LABEL,
  CELL_STYLE,
  type Cell,
} from "@/lib/admin/occupancy";
import { monthLabel } from "@/lib/dates";
import {
  BlockRangeDialog,
  type PendingBlock,
} from "@/components/admin/block-range-dialog";
import { cn } from "@/lib/utils";
import type { OccupancySpan, Vehicle, VehicleUnit } from "@/lib/types";

interface OccupancyGridProps {
  units: VehicleUnit[];
  vehicles: Vehicle[];
  spans: OccupancySpan[];
  startISO: string;
  days: number;
  onInspect: (refId: string, kind: "booking" | "block") => void;
  /**
   * When false the grid scrolls normally and cells are tap-to-inspect.
   * When true, dragging paints a block range.
   *
   * These have to be separate modes rather than one clever gesture: on
   * a phone a horizontal swipe is how you reach next week, so it cannot
   * also be how you select days without stealing scrolling from the
   * admin the PRD says is using this at the airport.
   */
  selectMode: boolean;
}

/** One in-progress drag across free days. */
interface Selection {
  unitId: string;
  anchor: number;
  head: number;
}

/**
 * Unit by day availability matrix. PRD 7.3 and AC-01 to AC-08.
 *
 * Rows are physical number plates rather than models, which is the
 * whole point: PRD 10.1 is explicit that tracking a stock count instead
 * of individual units breaks the moment somebody extends a rental or
 * swaps cars.
 *
 * A real table rather than nested grid divs. Rows are units and columns
 * are dates, so the semantics are already right, the first column
 * sticks for free, and a screen reader reads each cell with its row and
 * column headers attached.
 */
export function OccupancyGrid({
  units,
  vehicles,
  spans,
  startISO,
  days,
  onInspect,
  selectMode,
}: OccupancyGridProps) {
  const start = useMemo(() => new Date(startISO), [startISO]);
  const columns = useMemo(() => buildDayColumns(start, days), [start, days]);
  const rows = useMemo(
    () => buildMatrix(units, vehicles, spans, start, days),
    [units, vehicles, spans, start, days],
  );

  const [selection, setSelection] = useState<Selection | null>(null);
  const [pending, setPending] = useState<PendingBlock | null>(null);

  const inSelection = (unitId: string, index: number) =>
    selection?.unitId === unitId &&
    index >= Math.min(selection.anchor, selection.head) &&
    index <= Math.max(selection.anchor, selection.head);

  function beginDrag(
    event: React.PointerEvent<HTMLTableCellElement>,
    unitId: string,
    index: number,
    cell: Cell,
  ) {
    if (cell.state !== "free") {
      if (cell.refId && cell.kind) onInspect(cell.refId, cell.kind);
      return;
    }
    if (!selectMode) return;

    /* Capture on the cell that started the drag so every subsequent
       move keeps arriving here even once the finger has travelled off
       it. Without this, a touch drag reports nothing after the first
       cell and the admin can only ever block a single day. */
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelection({ unitId, anchor: index, head: index });
  }

  /**
   * Extends the range from the raw pointer position.
   *
   * Deliberately not driven by per-cell enter handlers. A captured
   * touch pointer never fires enter or over on its siblings, so hit
   * testing the point under the finger is the only approach that
   * behaves the same for a mouse and for a thumb.
   */
  function trackDrag(event: React.PointerEvent) {
    if (!selection) return;

    const under = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-day-index]");
    if (!under) return;
    if (under.dataset.unitId !== selection.unitId) return;

    const index = Number(under.dataset.dayIndex);
    if (Number.isNaN(index) || index === selection.head) return;
    setSelection({ ...selection, head: index });
  }

  /** Turns the finished drag into a block request, then clears it. */
  function endDrag() {
    if (!selection) return;
    const row = rows.find((r) => r.unit.id === selection.unitId);
    const lo = Math.min(selection.anchor, selection.head);
    const hi = Math.max(selection.anchor, selection.head);

    if (row) {
      setPending({
        unitId: row.unit.id,
        plate: row.unit.plate_number,
        label: row.label,
        fromISO: columns[lo].iso,
        toISO: columns[hi].iso,
      });
    }
    setSelection(null);
  }

  return (
    <>
      <figure
        className="card m-0 overflow-hidden"
        onPointerMove={trackDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="overflow-x-auto">
          {/* w-max, not w-full: a full-width table redistributes space and
              squeezes 35 day columns down to a few unreadable pixels on a
              phone. Fixed columns plus a scrolling parent is the only
              layout that survives both a desktop and a 375px screen. */}
          <table className="w-max min-w-full table-fixed border-separate border-spacing-0 text-sm">
            <caption className="sr-only">
              Vehicle availability by unit and date. Drag across free days to
              block a range, or select an occupied day to open its booking.
            </caption>

            <thead>
              <tr>
                <th
                  scope="col"
                  className="bg-card sticky left-0 z-20 min-w-[168px] border-r border-b px-4 py-2.5 text-left"
                >
                  <span className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                    Unit
                  </span>
                </th>

                {columns.map((col) => (
                  <th
                    key={col.iso}
                    scope="col"
                    className={cn(
                      "w-9 min-w-9 border-b px-0 py-1.5 text-center font-normal",
                      col.isWeekend && "bg-secondary/40",
                      col.isToday && "bg-primary/10",
                    )}
                  >
                    {col.monthLabel && (
                      <span className="text-primary block text-[9px] font-bold tracking-wide whitespace-nowrap">
                        {monthLabel(
                          col.monthLabel.year,
                          col.monthLabel.month,
                          "en",
                        ).slice(0, 3)}
                      </span>
                    )}
                    <span
                      className={cn(
                        "tnum block text-[11px]",
                        col.isToday
                          ? "text-primary font-bold"
                          : "text-muted-foreground",
                      )}
                    >
                      {col.dayOfMonth}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr key={row.unit.id} className="group">
                  <th
                    scope="row"
                    className="bg-card group-hover:bg-secondary/40 sticky left-0 z-10 border-r border-b px-4 py-2 text-left transition-colors"
                  >
                    <span className="tnum block text-xs font-bold">
                      {row.unit.plate_number}
                    </span>
                    <span className="text-muted-foreground block truncate text-[11px]">
                      {row.label}
                    </span>
                  </th>

                  {row.cells.map((cell, i) => {
                    const selected = inSelection(row.unit.id, i);
                    return (
                      <td
                        key={columns[i].iso}
                        data-unit-id={row.unit.id}
                        data-day-index={i}
                        title={`${row.unit.plate_number}, day ${columns[i].dayOfMonth}: ${CELL_LABEL[cell.state]}`}
                        onPointerDown={(e) => beginDrag(e, row.unit.id, i, cell)}
                        className={cn(
                          "h-11 w-9 min-w-9 border-b p-0 transition-colors",
                          /* Only swallow the browser gesture while painting a
                             range, so horizontal swipe still pages the dates. */
                          selectMode ? "cursor-crosshair touch-none" : "cursor-pointer",
                          columns[i].isWeekend &&
                            cell.state === "free" &&
                            "bg-secondary/25",
                          CELL_STYLE[cell.state],
                          cell.isStart && "rounded-l-[5px]",
                          cell.isEnd && "rounded-r-[5px]",
                          selected && "bg-primary/40 ring-primary ring-1 ring-inset",
                        )}
                      >
                        <span className="sr-only">{CELL_LABEL[cell.state]}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <figcaption className="text-muted-foreground bg-secondary/30 border-t px-4 py-2.5 text-xs">
          {selectMode
            ? "Drag across empty days to block a range."
            : "Swipe sideways to change dates. Tap a coloured day to open the booking behind it."}
        </figcaption>
      </figure>

      <BlockRangeDialog pending={pending} onClose={() => setPending(null)} />
    </>
  );
}
