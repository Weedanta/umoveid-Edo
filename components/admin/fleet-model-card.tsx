import Image from "next/image";
import { CircleAlert } from "lucide-react";
import { UnitStatusPill } from "@/components/admin/unit-status-pill";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/ui/responsive-table";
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

  const columns: TableColumn<VehicleUnit>[] = [
    {
      key: "plate",
      primary: true,
      header: "Plate",
      cell: (unit) => (
        <>
          <span className="tnum">{unit.plate_number}</span>
          <span className="text-muted-foreground block text-[11px] font-normal">
            {unit.color}
          </span>
        </>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (unit) => <UnitStatusPill status={unit.status} />,
    },
    {
      key: "odometer",
      align: "right",
      header: "Odometer",
      cell: (unit) => (
        <span className="text-muted-foreground">
          {unit.odometer_km.toLocaleString("id-ID")} km
        </span>
      ),
    },
    {
      key: "service",
      align: "right",
      header: "Service due",
      cell: (unit) => (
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
      ),
    },
  ];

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

      {/* One row per number plate. Four columns squeeze a plate down to
          three wrapped lines on a phone, and PRD 9 has this panel being
          used from a phone at the airport, so below `md` each unit
          becomes a block instead. */}
      <ResponsiveTable
        caption={`Physical units of the ${vehicle.brand} ${vehicle.model}`}
        columns={columns}
        rows={units}
        rowKey={(unit) => unit.id}
        className="rounded-none border-0 bg-transparent"
      />

    </article>
  );
}
