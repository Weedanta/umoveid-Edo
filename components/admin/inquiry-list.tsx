import { Badge } from "@/components/ui/badge";
import { fmtDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Inquiry } from "@/lib/types";

const TYPE_LABEL: Record<Inquiry["inquiry_type"], string> = {
  corporate: "Corporate",
  long_term: "Long-term",
  tour: "Tour",
  other: "General",
};

const STATUS_TONE: Record<Inquiry["status"], string> = {
  new: "bg-primary/15 text-primary border-primary/30",
  contacted: "bg-warn/15 text-warn border-warn/30",
  quoted: "bg-info/15 text-info border-info/30",
  won: "bg-primary/15 text-primary border-primary/30",
  lost: "bg-secondary text-muted-foreground border-border",
};

/**
 * Quote requests from the corporate and long-term pages. PRD AO-01.
 *
 * These are the highest value leads on the site, so the message is shown
 * in full rather than truncated: the whole point of the RFQ path is that
 * the terms are negotiated, and the first reply is better for having read
 * what they actually asked for.
 */
export function InquiryList({ inquiries }: { inquiries: Inquiry[] }) {
  if (inquiries.length === 0) {
    return (
      <p className="card text-muted-foreground px-6 py-12 text-center text-sm">
        No quote requests yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {inquiries.map((inquiry) => (
        <li key={inquiry.id}>
          <article className="card p-5">
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{inquiry.name}</h3>
                {inquiry.company && (
                  <p className="text-muted-foreground text-sm">{inquiry.company}</p>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Badge variant="secondary">{TYPE_LABEL[inquiry.inquiry_type]}</Badge>
                <Badge
                  variant="outline"
                  className={cn("capitalize", STATUS_TONE[inquiry.status])}
                >
                  {inquiry.status}
                </Badge>
              </div>
            </header>

            <p className="mt-3 text-sm leading-relaxed">{inquiry.message}</p>

            <footer className="text-muted-foreground mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t pt-3 text-xs">
              <span className="tnum">{inquiry.whatsapp}</span>
              <span>{inquiry.email}</span>
              <time dateTime={inquiry.created_at} className="tnum ml-auto">
                {fmtDate(inquiry.created_at, "en")}
              </time>
            </footer>
          </article>
        </li>
      ))}
    </ul>
  );
}
