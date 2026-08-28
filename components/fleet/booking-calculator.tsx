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
  Stepper,
  dateInputClass,
  defaultEnd,
  defaultStart,
} from "@/components/fleet/calculator-helpers";
import { quote, SERVICE_LABELS, type Quote } from "@/lib/pricing";
import { fromWitaInput } from "@/lib/dates";
import { href, t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type {
  Addon,
  DeliveryZone,
  PricingRule,
  ServiceType,
  Vehicle,
} from "@/lib/types";

interface BookingCalculatorProps {
  locale: Locale;
  vehicle: Vehicle;
  rules: PricingRule[];
  addons: Addon[];
  zones: DeliveryZone[];
  initial?: { from?: string; to?: string; service?: ServiceType };
}

/**
 * Live price calculator. PRD DU-05.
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
  addons,
  zones,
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
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [picked, setPicked] = useState<Record<string, number>>({});

  const zone = zones.find((z) => z.id === zoneId) ?? null;
  const invalid = new Date(to) <= new Date(from);

  const result = useMemo(() => {
    if (invalid) return null;
    return quote({
      vehicle,
      serviceType: service,
      startAt: fromWitaInput(from),
      endAt: fromWitaInput(to),
      rules,
      addons: addons
        .map((addon) => ({ addon, qty: picked[addon.id] ?? 0 }))
        .filter((row) => row.qty > 0),
      pickupZone: zone,
      returnZone: zone,
    });
  }, [invalid, vehicle, service, from, to, rules, addons, picked, zone]);

  const bookingQuery = new URLSearchParams({
    vehicle: vehicle.slug,
    service,
    from,
    to,
    zone: zone?.slug ?? "",
  }).toString();

  return (
    <div className="card p-6">
      <h3 className="text-lg font-bold">
        {t(locale, { en: "Build your quote", id: "Susun penawaran Anda" })}
      </h3>
      <p className="text-muted-foreground mt-1.5 text-sm">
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

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldRow id="calc-from" label={t(locale, { en: "Pick-up", id: "Ambil" })}>
            <input
              id="calc-from"
              type="datetime-local"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={dateInputClass}
            />
          </FieldRow>
          <FieldRow id="calc-to" label={t(locale, { en: "Return", id: "Kembali" })}>
            <input
              id="calc-to"
              type="datetime-local"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
              className={dateInputClass}
            />
          </FieldRow>
        </div>

        <FieldRow
          id="calc-zone"
          label={t(locale, { en: "Delivery area", id: "Area antar" })}
        >
          <Select value={zoneId} onValueChange={setZoneId}>
            <SelectTrigger id="calc-zone" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {zones.map((z) => (
                <SelectItem key={z.id} value={z.id}>
                  {locale === "id" ? z.name_id : z.name_en}
                  {z.fee > 0 ? ` · ${idr(z.fee)}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldRow>
      </div>

      <AddonPicker
        locale={locale}
        addons={addons}
        picked={picked}
        onChange={setPicked}
      />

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
            en: "No account needed. We hold the unit for 60 minutes.",
            id: "Tanpa perlu akun. Unit kami tahan selama 60 menit.",
          })}
        </p>
      </div>
    </div>
  );
}

/** The four most-requested extras. The rest live on the booking page. */
function AddonPicker({
  locale,
  addons,
  picked,
  onChange,
}: {
  locale: Locale;
  addons: Addon[];
  picked: Record<string, number>;
  onChange: (next: Record<string, number>) => void;
}) {
  return (
    <div className="mt-6 border-t pt-5">
      <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
        {t(locale, { en: "Add-ons", id: "Tambahan" })}
      </p>
      <ul className="mt-3 space-y-2.5">
        {addons.slice(0, 4).map((addon) => {
          const name = locale === "id" ? addon.name_id : addon.name_en;
          return (
            <li key={addon.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="text-muted-foreground tnum text-xs">
                  {idr(addon.price)}
                  {addon.price_type === "per_day" &&
                    ` / ${t(locale, { en: "day", id: "hari" })}`}
                  {addon.price_type === "per_hour" &&
                    ` / ${t(locale, { en: "hour", id: "jam" })}`}
                </p>
              </div>
              <Stepper
                value={picked[addon.id] ?? 0}
                onChange={(n) => onChange({ ...picked, [addon.id]: n })}
                label={name}
              />
            </li>
          );
        })}
      </ul>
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
