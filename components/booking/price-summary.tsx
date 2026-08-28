import Image from "next/image";
import { ShieldCheck, Timer } from "lucide-react";
import { fmtDateTime } from "@/lib/dates";
import { SERVICE_LABELS, type Quote } from "@/lib/pricing";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { ServiceType, Vehicle } from "@/lib/types";

/**
 * The running total, pinned beside the form. PRD BK-01.
 *
 * Visible at every step rather than revealed at the end. A price that
 * only appears on the last screen is the single most common reason a
 * rental form gets abandoned, and it would contradict the transparent
 * pricing promise the brand already makes. PRD 1.3.
 */
export function PriceSummary({
  locale,
  vehicle,
  image,
  quote,
  serviceType,
  startAt,
  endAt,
}: {
  locale: Locale;
  vehicle: Vehicle;
  image: string;
  quote: Quote;
  serviceType: ServiceType;
  startAt: string;
  endAt: string;
}) {
  return (
    <div className="card overflow-hidden lg:sticky lg:top-24">
      <div className="flex items-center gap-4 border-b p-5">
        <div className="bg-secondary relative size-16 shrink-0 overflow-hidden rounded-lg">
          <Image src={image} alt="" fill sizes="64px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-bold">
            {vehicle.brand} {vehicle.model}
          </h2>
          <p className="text-muted-foreground text-sm">
            {SERVICE_LABELS[serviceType][locale]}
          </p>
        </div>
      </div>

      <dl className="space-y-3 border-b p-5 text-sm">
        <Row label={t(locale, { en: "Pick-up", id: "Pengambilan" })}>
          <time dateTime={startAt}>{fmtDateTime(startAt, locale)}</time>
        </Row>
        <Row label={t(locale, { en: "Return", id: "Pengembalian" })}>
          <time dateTime={endAt}>{fmtDateTime(endAt, locale)}</time>
        </Row>
        <Row label={t(locale, { en: "Duration", id: "Durasi" })}>
          {quote.days} {t(locale, { en: quote.days === 1 ? "day" : "days", id: "hari" })}
        </Row>
      </dl>

      <div className="p-5">
        <ul className="space-y-2.5">
          {quote.lines.map((line) => {
            const detail = locale === "id" ? line.detail_id : line.detail_en;
            return (
              <li
                key={line.key}
                className="flex items-baseline justify-between gap-4 text-sm"
              >
                <span className="min-w-0">
                  <span className="block truncate">
                    {locale === "id" ? line.label_id : line.label_en}
                  </span>
                  {detail && (
                    <span className="text-muted-foreground text-xs">{detail}</span>
                  )}
                </span>
                <span className="tnum shrink-0 font-medium">{idr(line.amount)}</span>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex items-baseline justify-between border-t pt-4">
          <span className="font-semibold">
            {t(locale, { en: "Total", id: "Total" })}
          </span>
          <span className="tnum text-primary text-2xl font-bold">
            {idr(quote.total)}
          </span>
        </div>

        {serviceType === "self_drive" && quote.securityDeposit > 0 && (
          <Note icon={<ShieldCheck className="size-3.5" aria-hidden />}>
            {t(locale, {
              en: `A refundable ${idr(quote.securityDeposit)} deposit is collected at handover and returned the day the car comes back.`,
              id: `Deposit ${idr(quote.securityDeposit)} diambil saat serah terima dan dikembalikan pada hari mobil kembali.`,
            })}
          </Note>
        )}

        <Note icon={<Timer className="size-3.5" aria-hidden />}>
          {t(locale, {
            en: "Submitting holds this exact vehicle for 60 minutes while we confirm.",
            id: "Mengirim pesanan akan menahan kendaraan ini selama 60 menit sementara kami konfirmasi.",
          })}
        </Note>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd className="tnum text-right font-medium">{children}</dd>
    </div>
  );
}

function Note({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <p className="text-muted-foreground mt-3 flex items-start gap-2 text-xs leading-relaxed">
      <span className="text-primary mt-0.5 shrink-0">{icon}</span>
      {children}
    </p>
  );
}
