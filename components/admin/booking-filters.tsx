"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookingRow, type BookingRowData } from "@/components/admin/booking-row";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

type Tab = "all" | BookingStatus;

const TABS: Array<{ key: Tab; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Awaiting" },
  { key: "confirmed", label: "Confirmed" },
  { key: "ongoing", label: "On the road" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

/**
 * Booking list with status tabs and code search. PRD AB-01.
 *
 * Filtering happens in the browser because the whole list is at most a
 * few hundred rows for a fleet this size, and a round trip per keystroke
 * would be slower and worse on a phone with patchy signal. Past roughly
 * a thousand bookings this moves to a server query with pagination.
 */
export function BookingFilters({
  rows,
  initialQuery = "",
  initialStatus = "all",
}: {
  rows: BookingRowData[];
  initialQuery?: string;
  initialStatus?: Tab;
}) {
  const [tab, setTab] = useState<Tab>(initialStatus);
  const [query, setQuery] = useState(initialQuery);

  const counts = useMemo(() => {
    const map = new Map<Tab, number>([["all", rows.length]]);
    for (const row of rows) {
      map.set(row.booking.status, (map.get(row.booking.status) ?? 0) + 1);
    }
    return map;
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (tab !== "all" && row.booking.status !== tab) return false;
      if (!needle) return true;
      return (
        row.booking.booking_code.toLowerCase().includes(needle) ||
        row.customerName.toLowerCase().includes(needle) ||
        row.plate.toLowerCase().includes(needle) ||
        row.vehicleLabel.toLowerCase().includes(needle)
      );
    });
  }, [rows, tab, query]);

  return (
    <section className="space-y-4">
      <div className="relative">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by code, guest, plate or model"
          aria-label="Search bookings"
          className="h-11 pl-9"
        />
      </div>

      <nav aria-label="Filter by status" className="no-scrollbar -mx-1 overflow-x-auto px-1">
        <ul className="flex w-max gap-1.5">
          {TABS.map((item) => {
            const active = tab === item.key;
            const count = counts.get(item.key) ?? 0;
            return (
              <li key={item.key}>
                <Button
                  variant={active ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTab(item.key)}
                  aria-pressed={active}
                  className="h-9 gap-1.5"
                >
                  {item.label}
                  <span
                    className={cn(
                      "tnum text-[11px]",
                      active ? "opacity-80" : "text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </Button>
              </li>
            );
          })}
        </ul>
      </nav>

      {filtered.length === 0 ? (
        <p className="card text-muted-foreground px-6 py-16 text-center text-sm">
          No bookings match that.
        </p>
      ) : (
        <ul className="card divide-border divide-y overflow-hidden">
          {filtered.map((row) => (
            <li key={row.booking.id}>
              <BookingRow row={row} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
