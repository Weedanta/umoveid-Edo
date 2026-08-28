import { CELL_LABEL, CELL_STYLE, type CellState } from "@/lib/admin/occupancy";
import { cn } from "@/lib/utils";

const ORDER: CellState[] = ["free", "confirmed", "ongoing", "hold", "blocked"];

/**
 * Names every colour on the grid.
 *
 * Not decoration. The matrix uses hue to compress a lot of state into a
 * small space, and hue alone fails for anyone with a colour vision
 * deficiency, so the legend plus the per-cell title attribute carry the
 * same information in words.
 */
export function OccupancyLegend() {
  return (
    <ul className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
      {ORDER.map((state) => (
        <li key={state} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn(
              "size-3 rounded-[3px] border",
              state === "free" ? "border-border" : "border-transparent",
              CELL_STYLE[state].split(" ")[0],
            )}
          />
          {CELL_LABEL[state]}
        </li>
      ))}
    </ul>
  );
}
