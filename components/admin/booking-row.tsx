import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/booking/status-badge";
import { fmtDateTime } from "@/lib/dates";
import { SERVICE_LABELS } from "@/lib/pricing";
import { idr } from "@/lib/utils";
import type { Booking } from "@/lib/types";

export interface BookingRowData {
  booking: Booking;
  plate: string;
  vehicleLabel: string;
  customerName: string;
  customerCountry: string;
}

/**
 * One booking in the admin lists.
 *
 * Deliberately a stacked card rather than a table row. The admin reads
 * this on a phone between airport runs, and a seven-column table on a
 * 390px screen is either scrolled sideways or truncated into nonsense.
 */
export function BookingRow({ row }: { row: BookingRowData }) {
  const { booking } = row;

  return (
    <Link
      href={`/admin/bookings?code=${booking.booking_code}`}
      className="hover:bg-secondary/50 flex items-center gap-4 px-4 py-4 transition-colors sm:px-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tnum text-sm font-bold">{booking.booking_code}</span>
          <StatusBadge status={booking.status} locale="en" />
        </div>

        <p className="mt-1.5 truncate text-sm font-medium">
          {row.customerName}
          <span className="text-muted-foreground font-normal">
            {row.customerCountry ? ` · ${row.customerCountry}` : ""}
          </span>
        </p>

        <p className="text-muted-foreground mt-0.5 truncate text-xs">
          {row.vehicleLabel} · {row.plate} · {SERVICE_LABELS[booking.service_type].en}
        </p>

        <p className="text-muted-foreground tnum mt-1 text-xs">
          {fmtDateTime(booking.start_at, "en")} → {fmtDateTime(booking.end_at, "en")}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="tnum font-semibold">{idr(booking.total, { compact: true })}</p>
        <p className="text-muted-foreground text-xs capitalize">{booking.source}</p>
      </div>

      <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
    </Link>
  );
}
