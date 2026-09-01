"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FieldRow,
  defaultEnd,
  defaultStart,
} from "@/components/fleet/calculator-helpers";
import { DateRangeField } from "@/components/search/date-range-field";
import { quote, SERVICE_LABELS, type Quote } from "@/lib/pricing";
import { fromWitaInput } from "@/lib/dates";
import { href, t, type Locale } from "@/lib/i18n";
import { useModelAvailability } from "@/lib/use-model-availability";
import { idr } from "@/lib/utils";
import type { PricingRule, ServiceType, Vehicle } from "@/lib/types";

interface BookingCalculatorProps {
  locale: Locale;
  vehicle: Vehicle;
  rules: PricingRule[];
  initial?: { from?: string; to?: string; service?: ServiceType };
}

/**
 * Live price preview. PRD DU-05.
 *
 * Deliberately not the booking form. It used to carry the delivery zone
 * and an add-on picker as well, which made it a near copy of booking
 * step one — the same seven questions, asked on the page before the
 * page that asks them. Whatever a visitor entered here was thrown away
 * on the next screen except the two values the URL carried. So it now
 * answers the one question a model page is for: what does this car cost
 * for my dates. Everything else is asked once, at booking.
 *
 * Calls the same `quote()` the server runs when it writes the booking,
 * so the number here and the number on the confirmation cannot diverge.
 * The server still recomputes and ignores whatever the client sends;
 * this is a preview, not an authority.
 */
export function BookingCalculator({
  locale,
  vehicle,
  rules,
  initial,
}: BookingCalculatorProps) {
  const services = useMemo(
    () => Array.from(new Set(rules.map((r) => r.service_type))) as ServiceType[],
    [rules],
  );

  /* Seeded from the URL rather than from server props, so the page above
     stays statically rendered for SEO while a visitor arriving from
     /search still lands on their own dates. */
  const params = useSearchParams();
  const seed = {
    service: (params.get("service") as ServiceType | null) ?? initial?.service,
    from: params.get("from") ?? initial?.from,
    to: params.get("to") ?? initial?.to,
  };

  const [service, setService] = useState<ServiceType>(
    seed.service && services.includes(seed.service) ? seed.service : services[0],
  );
  const [from, setFrom] = useState(() => seed.from ?? defaultStart());
  const [to, setTo] = useState(
    () => seed.to ?? defaultEnd(vehicle.min_rental_days),
  );
  const invalid = new Date(to) <= new Date(from);
  const fullDays = useModelAvailability(vehicle.slug);

  const result = useMemo(() => {
    if (invalid) return null;
    return quote({
      vehicle,
      serviceType: service,
      startAt: fromWitaInput(from),
      endAt: fromWitaInput(to),
      rules,
      addons: [],
      pickupZone: null,
      returnZone: null,
    });
  }, [invalid, vehicle, service, from, to, rules]);

  const bookingQuery = new URLSearchParams({
    vehicle: vehicle.slug,
    service,
    from,
    to,
  }).toString();

  return (
    <div className="card p-6">
      <h3 className="text-lg font-bold">
        {t(locale, { en: "Build your quote", id: "Susun penawaran Anda" })}
      </h3>
      <p className="text-muted-foreground text-body mt-1.5">
        {t(locale, {
          en: "Every figure below is the real price. Nothing gets added later.",
          id: "Setiap angka di bawah adalah harga sebenarnya. Tidak ada tambahan belakangan.",
        })}
      </p>

      <div className="mt-6 space-y-4">
        {services.length > 1 && (
          <FieldRow
            id="calc-service"
            label={t(locale, { en: "Service", id: "Layanan" })}
          >
            <Select
              value={service}
              onValueChange={(v) => setService(v as ServiceType)}
            >
              <SelectTrigger id="calc-service" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {services.map((s) => (
                  <SelectItem key={s} value={s}>
                    {SERVICE_LABELS[s][locale]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
        )}

        <DateRangeField
          locale={locale}
          from={from}
          to={to}
          unavailable={fullDays}
          onChange={(next) => {
            setFrom(next.from);
            setTo(next.to);
          }}
          label={t(locale, { en: "Rental window", id: "Rentang sewa" })}
          className="border-input rounded-xl border px-3.5 py-2.5"
        />
      </div>

      <div className="mt-6 border-t pt-5">
        {invalid ? (
          <p className="text-destructive text-sm">
            {t(locale, {
              en: "Return time must be after pick-up.",
              id: "Waktu pengembalian harus setelah pengambilan.",
            })}
          </p>
        ) : (
          result && (
            <QuoteLines locale={locale} result={result} service={service} />
          )
        )}

        <Button
          asChild
          size="lg"
          disabled={invalid}
          className="mt-5 h-12 w-full gap-2 text-[15px]"
        >
          <Link href={`${href(locale, "/booking")}?${bookingQuery}`}>
            {t(locale, { en: "Continue to booking", id: "Lanjut ke pemesanan" })}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Button>

        <p className="text-muted-foreground mt-3 text-center text-xs">
          {t(locale, {
            en: "Pick-up area and extras come next. No account needed, and we hold the unit for 60 minutes.",
            id: "Area penjemputan dan tambahan dipilih berikutnya. Tanpa perlu akun, dan unit kami tahan selama 60 menit.",
          })}
        </p>
      </div>
    </div>
  );
}

/** Itemised bill. Every line the customer will be charged, in order. */
function QuoteLines({
  locale,
  result,
  service,
}: {
  locale: Locale;
  result: Quote;
  service: ServiceType;
}) {
  return (
    <>
      <ul className="space-y-2.5">
        {result.lines.map((line) => {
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
          {idr(result.total)}
        </span>
      </div>

      {service === "self_drive" && result.securityDeposit > 0 && (
        <p className="text-muted-foreground mt-2 text-xs">
          {t(locale, {
            en: `Plus a refundable ${idr(result.securityDeposit)} deposit, returned the day the car comes back.`,
            id: `Ditambah deposit ${idr(result.securityDeposit)} yang dikembalikan pada hari mobil kembali.`,
          })}
        </p>
      )}
    </>
  );
}
