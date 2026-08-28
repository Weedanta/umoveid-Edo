"use client";

import Link from "next/link";
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/booking/status-badge";
import { fmtDateTime } from "@/lib/dates";
import { SERVICE_LABELS } from "@/lib/pricing";
import { idr } from "@/lib/utils";
import type { AvailabilityBlock, Booking, Customer } from "@/lib/types";

const BLOCK_REASON: Record<string, string> = {
  maintenance: "Maintenance",
  owner_use: "Owner use",
  damaged: "Damaged",
  external_rental: "Booked elsewhere",
  other: "Other",
};

export interface PeekTarget {
  refId: string;
  kind: "booking" | "block";
}

/**
 * Side panel for whatever the admin tapped on the grid. PRD AC-05.
 *
 * A sheet rather than a route change: the admin is scanning the matrix
 * for a free slot and needs to glance at one booking without losing
 * their scroll position across thirty columns.
 */
export function OccupancyPeek({
  target,
  bookings,
  blocks,
  customers,
  onClose,
}: {
  target: PeekTarget | null;
  bookings: Booking[];
  blocks: AvailabilityBlock[];
  customers: Customer[];
  onClose: () => void;
}) {
  const booking =
    target?.kind === "booking"
      ? bookings.find((b) => b.id === target.refId)
      : undefined;
  const block =
    target?.kind === "block"
      ? blocks.find((b) => b.id === target.refId)
      : undefined;
  const customer = booking
    ? customers.find((c) => c.id === booking.customer_id)
    : undefined;

  return (
    <Sheet open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        {booking && (
          <>
            <SheetHeader>
              <SheetTitle className="tnum">{booking.booking_code}</SheetTitle>
              <SheetDescription>
                {SERVICE_LABELS[booking.service_type].en} via {booking.source}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 overflow-y-auto px-4 pb-4">
              <StatusBadge status={booking.status} locale="en" />

              <dl className="space-y-3 text-sm">
                <PeekRow label="Guest">{customer?.full_name ?? "Guest"}</PeekRow>
                <PeekRow label="Country">{customer?.country ?? "-"}</PeekRow>
                <PeekRow label="WhatsApp">
                  <span className="tnum">{customer?.whatsapp ?? "-"}</span>
                </PeekRow>
                <PeekRow label="Pick-up">
                  {fmtDateTime(booking.start_at, "en")}
                </PeekRow>
                <PeekRow label="Return">
                  {fmtDateTime(booking.end_at, "en")}
                </PeekRow>
                <PeekRow label="Total">
                  <span className="tnum text-primary font-bold">
                    {idr(booking.total)}
                  </span>
                </PeekRow>
              </dl>

              {booking.customer_note && (
                <p className="bg-secondary/50 rounded-lg p-3 text-sm leading-relaxed">
                  {booking.customer_note}
                </p>
              )}

              <Button asChild className="w-full">
                <Link href={`/admin/bookings?code=${booking.booking_code}`}>
                  Open full booking
                </Link>
              </Button>
            </div>
          </>
        )}

        {block && (
          <>
            <SheetHeader>
              <SheetTitle>{BLOCK_REASON[block.reason] ?? block.reason}</SheetTitle>
              <SheetDescription>
                Manually blocked, not a customer booking.
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 px-4 pb-4">
              <dl className="space-y-3 text-sm">
                <PeekRow label="From">{fmtDateTime(block.start_at, "en")}</PeekRow>
                <PeekRow label="Until">{fmtDateTime(block.end_at, "en")}</PeekRow>
              </dl>

              {block.note && (
                <p className="bg-secondary/50 rounded-lg p-3 text-sm leading-relaxed">
                  {block.note}
                </p>
              )}

              <Button variant="outline" className="w-full" onClick={onClose}>
                Close
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function PeekRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b pb-3 last:border-0">
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}
