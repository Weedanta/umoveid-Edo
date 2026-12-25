import Link from "next/link";
import {
  AlertTriangle, CalendarCheck, CalendarClock, Clock, TrendingUp, Wrench,
} from "lucide-react";
import { StatCard } from "@/components/admin/stat-card";
import { BookingRow } from "@/components/admin/booking-row";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getAdminSummary, getBookingRows, getUtilisation } from "@/lib/data/repo";
import { requireAdmin } from "@/lib/admin/guard";
import { fmtDate } from "@/lib/dates";
import { idr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard" };

/**
 * Daily operations screen. PRD 7.4 and AD-01 to AD-04.
 *
 * Answers the three questions an admin opens the panel to ask: who is
 * leaving today, who is coming back, and what is waiting on me.
 */
export default async function AdminDashboard() {
  await requireAdmin();
  const [summary, rows, utilisation] = await Promise.all([
    getAdminSummary(),
    getBookingRows(),
    getUtilisation(),
  ]);

  const todayCodes = new Set(
    [...summary.departingToday, ...summary.returningToday, ...summary.awaiting].map(
      (b) => b.booking_code,
    ),
  );
  const todayRows = rows.filter((r) => todayCodes.has(r.booking.booking_code));

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Today</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {fmtDate(new Date(), "en")} · Bali time
          </p>
        </div>
        <Button asChild size="sm" className="h-10">
          <Link href="/admin/bookings?new=1">Add manual booking</Link>
        </Button>
      </header>

      {/* --- the four cards --- */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Departing today"
          value={summary.departingToday.length}
          hint="Hand over keys and log fuel"
          href="/admin/bookings?filter=departing"
          tone="primary"
          icon={<CalendarCheck className="size-4" aria-hidden />}
        />
        <StatCard
          label="Returning today"
          value={summary.returningToday.length}
          hint="Check condition and close out"
          href="/admin/bookings?filter=returning"
          icon={<CalendarClock className="size-4" aria-hidden />}
        />
        <StatCard
          label="Awaiting confirmation"
          value={summary.awaiting.length}
          hint="Hold expires 60 minutes after submit"
          href="/admin/bookings?status=pending"
          tone={summary.awaiting.length > 0 ? "warn" : "neutral"}
          icon={<Clock className="size-4" aria-hidden />}
        />
        <StatCard
          label="Expired holds"
          value={summary.expiredHolds.length}
          hint="Units released back to the pool"
          href="/admin/bookings?status=expired"
          tone={summary.expiredHolds.length > 0 ? "danger" : "neutral"}
          icon={<AlertTriangle className="size-4" aria-hidden />}
        />
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {/* --- today's movements --- */}
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
            {/* Departures and returns dated today, plus every hold still
                waiting on a decision whatever date it is for. */}
            <h2 className="font-semibold">Needs attention</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/bookings">All bookings</Link>
            </Button>
          </header>

          {todayRows.length === 0 ? (
            <p className="text-muted-foreground px-5 py-12 text-center text-sm">
              Nothing scheduled for today.
            </p>
          ) : (
            <ul className="divide-border divide-y">
              {todayRows.map((row) => (
                <li key={row.booking.id}>
                  <BookingRow row={row} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          {/* --- revenue --- */}
          <section className="card p-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-primary size-4" aria-hidden />
              <h2 className="font-semibold">This month</h2>
            </div>
            <p className="font-display tnum mt-4 text-3xl font-bold">{idr(summary.monthRevenue)}</p>
            <p className="text-muted-foreground mt-1 text-sm">
              {summary.monthCount} bookings · {summary.activeUnits} of{" "}
              {summary.totalUnits} units active
            </p>
          </section>

          {/* --- utilisation --- */}
          <section className="card p-5">
            <h2 className="font-semibold">Utilisation, last 30 days</h2>
            <ul className="mt-4 space-y-3.5">
              {utilisation.slice(0, 6).map((row) => (
                <li key={row.unit.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate">
                      {row.label}
                      <span className="text-muted-foreground tnum ml-1.5 text-xs">
                        {row.unit.plate_number}
                      </span>
                    </span>
                    <span className="tnum shrink-0 font-semibold">{row.percent}%</span>
                  </div>
                  <Progress value={row.percent} className="mt-1.5 h-1.5" />
                </li>
              ))}
            </ul>
          </section>

          {/* --- maintenance warnings --- */}
          {summary.dueSoon.length > 0 && (
            <section className="card border-warn/30 bg-warn/5 p-5">
              <div className="flex items-center gap-2">
                <Wrench className="text-warn size-4" aria-hidden />
                <h2 className="font-semibold">Due within 30 days</h2>
              </div>
              <ul className="mt-3 space-y-2">
                {summary.dueSoon.map((unit) => (
                  <li key={unit.id} className="flex justify-between gap-3 text-sm">
                    <span className="tnum truncate">{unit.plate_number}</span>
                    <span className="text-muted-foreground tnum shrink-0 text-xs">
                      tax {fmtDate(unit.tax_due_date, "en")} · service{" "}
                      {fmtDate(unit.service_due_date, "en")}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
