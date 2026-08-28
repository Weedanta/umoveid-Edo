import { Badge } from "@/components/ui/badge";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

const LABEL: Record<BookingStatus, { en: string; id: string }> = {
  pending: { en: "Awaiting confirmation", id: "Menunggu konfirmasi" },
  confirmed: { en: "Confirmed", id: "Terkonfirmasi" },
  ongoing: { en: "On the road", id: "Sedang berjalan" },
  completed: { en: "Completed", id: "Selesai" },
  cancelled: { en: "Cancelled", id: "Dibatalkan" },
  no_show: { en: "No show", id: "Tidak hadir" },
  expired: { en: "Hold expired", id: "Hold kedaluwarsa" },
};

/** Colour carries meaning but never alone: the label always says it too. */
const TONE: Record<BookingStatus, string> = {
  pending: "bg-warn/15 text-warn border-warn/30",
  confirmed: "bg-primary/15 text-primary border-primary/30",
  ongoing: "bg-info/15 text-info border-info/30",
  completed: "bg-secondary text-muted-foreground border-border",
  cancelled: "bg-destructive/15 text-destructive border-destructive/30",
  no_show: "bg-destructive/15 text-destructive border-destructive/30",
  expired: "bg-secondary text-muted-foreground border-border",
};

export function StatusBadge({
  status,
  locale,
  className,
}: {
  status: BookingStatus;
  locale: Locale;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-semibold", TONE[status], className)}>
      {t(locale, LABEL[status])}
    </Badge>
  );
}

export { LABEL as BOOKING_STATUS_LABEL };
