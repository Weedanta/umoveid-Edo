import { Badge } from "@/components/ui/badge";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/ui/responsive-table";
import { fmtDate } from "@/lib/dates";
import { idr } from "@/lib/utils";
import type { Booking, Customer } from "@/lib/types";

export interface CustomerRow {
  customer: Customer;
  bookings: number;
  lifetimeValue: number;
  lastSeen: string | null;
}

/** Rolls bookings up per customer. PRD AO-01. */
export function buildCustomerRows(
  customers: Customer[],
  bookings: Booking[],
): CustomerRow[] {
  return customers
    .map((customer) => {
      const mine = bookings.filter(
        (b) =>
          b.customer_id === customer.id &&
          !["cancelled", "expired", "no_show"].includes(b.status),
      );
      const last = mine
        .map((b) => b.start_at)
        .sort()
        .at(-1);

      return {
        customer,
        bookings: mine.length,
        lifetimeValue: mine.reduce((sum, b) => sum + b.total, 0),
        lastSeen: last ?? null,
      };
    })
    .sort((a, b) => b.lifetimeValue - a.lifetimeValue);
}

/**
 * Customer list, ordered by what they have actually spent.
 *
 * Lifetime value up front because PRD 1.4 makes the point that U-Move
 * runs on few transactions of high value: a returning Alphard guest is
 * worth chasing in a way a one-off airport transfer is not.
 */
export function CustomerTable({ rows }: { rows: CustomerRow[] }) {
  const columns: TableColumn<CustomerRow>[] = [
    {
      key: "guest",
      primary: true,
      header: "Guest",
      cell: ({ customer }) => (
        <>
          {customer.full_name}
          <span className="text-muted-foreground block text-xs font-normal">
            {customer.whatsapp}
          </span>
        </>
      ),
    },
    {
      key: "country",
      header: "Country",
      cell: ({ customer }) => (
        <span className="text-muted-foreground">{customer.country}</span>
      ),
    },
    {
      key: "trips",
      align: "right",
      header: "Trips",
      cell: ({ bookings }) => bookings,
    },
    {
      key: "lifetime",
      align: "right",
      header: "Lifetime",
      cell: ({ lifetimeValue }) => (
        <span className="font-semibold">{idr(lifetimeValue, { compact: true })}</span>
      ),
    },
    {
      key: "last",
      align: "right",
      header: "Last trip",
      cell: ({ lastSeen, customer }) => (
        <span className="text-muted-foreground text-xs">
          {lastSeen ? fmtDate(lastSeen, "en") : "Never"}
          {customer.customer_type === "corporate" && (
            <Badge variant="secondary" className="ml-2">Corporate</Badge>
          )}
        </span>
      ),
    },
  ];

  return (
    <ResponsiveTable
      caption="Customers by lifetime value"
      columns={columns}
      rows={rows}
      rowKey={({ customer }) => customer.id}
    />
  );
}
