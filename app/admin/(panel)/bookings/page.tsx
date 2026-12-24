import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingFilters } from "@/components/admin/booking-filters";
import { getBookingRows } from "@/lib/data/repo";
import { requireAdmin } from "@/lib/admin/guard";
import type { BookingStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Bookings" };

const STATUSES: BookingStatus[] = [
  "pending", "confirmed", "ongoing", "completed", "cancelled", "no_show", "expired",
];

function asStatus(value: string | undefined) {
  return value && STATUSES.includes(value as BookingStatus)
    ? (value as BookingStatus)
    : "all";
}

export default async function AdminBookingsPage({
  searchParams,
}: PageProps<"/admin/bookings">) {
  await requireAdmin();
  const sp = await searchParams;
  const rows = await getBookingRows();

  const code = Array.isArray(sp.code) ? sp.code[0] : sp.code;
  const status = Array.isArray(sp.status) ? sp.status[0] : sp.status;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Every reservation, including the ones taken over WhatsApp.
          </p>
        </div>

        {/* PRD AB-05: during the transition most bookings still arrive by
            chat. If they cannot be entered here the calendar goes wrong
            and the whole system stops being trusted. */}
        <Button size="sm" className="h-10 gap-1.5">
          <Plus className="size-4" aria-hidden />
          Manual booking
        </Button>
      </header>

      <BookingFilters
        rows={rows}
        initialQuery={code ?? ""}
        initialStatus={asStatus(status)}
      />
    </div>
  );
}
