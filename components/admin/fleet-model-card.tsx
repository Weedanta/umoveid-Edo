import Image from "next/image";
import { CircleAlert } from "lucide-react";
import { UnitStatusPill } from "@/components/admin/unit-status-pill";
import { fmtDate } from "@/lib/dates";
import { idr } from "@/lib/utils";
import type { VehicleUnit, Vehicle } from "@/lib/types";

/** Days from now that a tax or service date counts as urgent. */
const DUE_SOON_DAYS = 30;

function dueSoon(date: string) {
  return new Date(date).getTime() - Date.now() < DUE_SOON_DAYS * 86_400_000;
}

/**
 * One vehicle model with its physical units listed underneath.
 *
 * The nesting is the point: PRD AF-05 wants plates managed under their
 * model rather than in one flat list, because "which Zenix" is the
 * question the admin is actually asking when a car goes in for service.
 */
export function FleetModelCard({
  vehicle,
  units,
  image,
  fromRate,
}: {
  vehicle: Vehicle;
  units: VehicleUnit[];
  image: string;
  fromRate: number;
}) {
  const active = units.filter((u) => u.status === "active").length;

  return (
    <article className="card overflow-hidden">
      <header className="flex items-center gap-4 border-b p-4">
        <div className="bg-secondary relative size-16 shrink-0 overflow-hidden rounded-lg">
          {image && (
            <Image src={image} alt="" fill sizes="64px" className="object-cover" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-bold">
            {vehicle.brand} {vehicle.model}
          </h2>
          <p className="text-muted-foreground text-xs">
            {vehicle.year} · {vehicle.seats} seats · {active} of {units.length} active
          </p>
          <p className="tnum text-primary mt-0.5 text-sm font-semibold">
            {idr(fromRate)}
            <span className="text-muted-foreground font-normal"> / day</span>
          </p>
        </div>

        {!vehicle.published && (
          <span className="bg-secondary text-muted-foreground rounded-md px-2 py-1 text-[10px] font-semibold tracking-wide uppercase">
            Draft
          </span>
        )}
      </header>

      <table className="w-full text-sm">
        <caption className="sr-only">
          Physical units of the {vehicle.brand} {vehicle.model}
        </caption>
        <thead>
          <tr className="text-muted-foreground text-[10px] tracking-[0.12em] uppercase">
            <th scope="col" className="px-4 py-2 text-left font-semibold">Plate</th>
            <th scope="col" className="px-2 py-2 text-left font-semibold">Status</th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">Odometer</th>
            <th scope="col" className="px-4 py-2 text-right font-semibold">Service due</th>
          </tr>
        </thead>
        <tbody>
          {units.map((unit) => (
            <tr key={unit.id} className="hover:bg-secondary/40 border-t transition-colors">
              <th scope="row" className="tnum px-4 py-2.5 text-left font-semibold">
                {unit.plate_number}
                <span className="text-muted-foreground block text-[11px] font-normal">
                  {unit.color}
                </span>
              </th>
              <td className="px-2 py-2.5">
                <UnitStatusPill status={unit.status} />
              </td>
              <td className="tnum text-muted-foreground px-2 py-2.5 text-right">
                {unit.odometer_km.toLocaleString("id-ID")} km
              </td>
              <td className="tnum px-4 py-2.5 text-right">
                <span
                  className={
                    dueSoon(unit.service_due_date)
                      ? "text-warn inline-flex items-center gap-1 font-medium"
                      : "text-muted-foreground"
                  }
                >
                  {dueSoon(unit.service_due_date) && (
                    <CircleAlert className="size-3.5" aria-hidden />
                  )}
                  {fmtDate(unit.service_due_date, "en")}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
