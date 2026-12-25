import {
  CustomerTable,
  buildCustomerRows,
} from "@/components/admin/customer-table";
import { InquiryList } from "@/components/admin/inquiry-list";
import { getBookings, getCustomers, getInquiries } from "@/lib/data/repo";
import { requireAdmin } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";

export const metadata = { title: "Customers" };

/**
 * Customers and quote requests. PRD AO-01.
 *
 * The two live on one screen because they are the same job: a corporate
 * enquiry is a customer who has not booked yet, and splitting them across
 * two tabs means the highest value leads sit somewhere the admin has no
 * daily reason to open.
 */
export default async function AdminCustomersPage() {
  await requireAdmin();
  const [customers, bookings, inquiries] = await Promise.all([
    getCustomers(),
    getBookings(),
    getInquiries(),
  ]);

  const rows = buildCustomerRows(customers, bookings);
  const pending = inquiries.filter((i) => i.status === "new").length;

  return (
    <div className="min-w-0 p-4 sm:p-6 lg:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {customers.length} guests on record, {inquiries.length} quote requests
          {pending > 0 ? `, ${pending} still unanswered` : ""}.
        </p>
      </header>

      <CustomerTable rows={rows} />

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold">Quote requests</h2>
        <InquiryList inquiries={inquiries} />
      </section>
    </div>
  );
}
