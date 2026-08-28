import { Badge } from "@/components/ui/badge";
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
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <caption className="sr-only">Customers by lifetime value</caption>
          <thead>
            <tr className="text-muted-foreground border-b text-[10px] tracking-[0.12em] uppercase">
              <th scope="col" className="px-5 py-3 text-left font-semibold">Guest</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold">Country</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Trips</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Lifetime</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Last trip</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ customer, bookings, lifetimeValue, lastSeen }) => (
              <tr key={customer.id} className="hover:bg-secondary/40 border-b transition-colors last:border-0">
                <th scope="row" className="px-5 py-3 text-left font-medium">
                  {customer.full_name}
                  <span className="text-muted-foreground block text-xs font-normal">
                    {customer.whatsapp}
                  </span>
                </th>
                <td className="text-muted-foreground px-3 py-3">{customer.country}</td>
                <td className="tnum px-3 py-3 text-right">{bookings}</td>
                <td className="tnum px-3 py-3 text-right font-semibold">
                  {idr(lifetimeValue, { compact: true })}
                </td>
                <td className="tnum text-muted-foreground px-5 py-3 text-right text-xs">
                  {lastSeen ? fmtDate(lastSeen, "en") : "Never"}
                  {customer.customer_type === "corporate" && (
                    <Badge variant="secondary" className="ml-2">Corporate</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
