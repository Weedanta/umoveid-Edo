import { cn } from "@/lib/utils";
import type { Vehicle } from "@/lib/types";

/** Two short lines per car: INNOVA over ZENIX, DENZA over D9. */
function posterLines({ brand, model }: Pick<Vehicle, "brand" | "model">) {
  const [first, ...rest] = model.split(" ");
  return rest.length > 0 ? [first, rest.join(" ")] : [brand, model];
}

/**
 * The car name the way U-Move's Instagram posters set it: stacked,
 * capitals, white over emerald. Size comes from the caller.
 */
export function PosterName({
  vehicle,
  className,
}: {
  vehicle: Pick<Vehicle, "brand" | "model">;
  className?: string;
}) {
  const [top, bottom] = posterLines(vehicle);
  return (
    <span
      className={cn(
        "font-display -ml-[0.05em] block font-extrabold tracking-[-0.045em] uppercase",
        className,
      )}
    >
      <span className="block leading-[0.9]">{top}</span>
      <span className="text-primary block leading-[0.9]">{bottom}</span>
    </span>
  );
}
