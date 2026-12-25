import { CalendarBoard } from "@/components/admin/calendar-board";
import {
  getBlocks, getBookings, getCustomers, getOccupancy, getUnits, getVehicles,
} from "@/lib/data/repo";
import { requireAdmin } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";

export const metadata = { title: "Calendar" };

/**
 * Availability calendar. PRD 9.3.
 *
 * The window is fetched wide (90 days) so paging left or right inside
 * the board needs no round trip. Ten units across three months is a few
 * hundred spans, which is nothing to send at once and a great deal
 * nicer than a spinner every time the admin taps next.
 */
export default async function AdminCalendarPage() {
  await requireAdmin();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 7);

  const end = new Date(start);
  end.setDate(end.getDate() + 90);

  const [units, vehicles, spans, bookings, blocks, customers] = await Promise.all([
    getUnits(),
    getVehicles(),
    getOccupancy(start.toISOString(), end.toISOString()),
    getBookings(),
    getBlocks(),
    getCustomers(),
  ]);

  return (
    <div className="min-w-0 p-4 sm:p-6 lg:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Every number plate, day by day. Drag across free days to block them.
        </p>
      </header>

      <CalendarBoard
        units={units}
        vehicles={vehicles}
        spans={spans}
        bookings={bookings}
        blocks={blocks}
        customers={customers}
        startISO={start.toISOString()}
      />
    </div>
  );
}
