"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { fmtDateTime } from "@/lib/dates";
import { SERVICE_LABELS } from "@/lib/pricing";
import { href, t, type Locale } from "@/lib/i18n";
import type { DeliveryZone, ServiceType } from "@/lib/types";
import type { CustomerDraft } from "@/components/booking/step-customer";
import type { RentalDraft } from "@/components/booking/step-rental";

/**
 * Step three. PRD BK-09.
 *
 * Everything the customer entered, read back in plain language before
 * they commit. Consent is a separate deliberate tick, and the moment it
 * is given gets stamped server-side into `terms_accepted_at`, which is
 * what UU 27/2022 actually requires. PRD 21.
 */
export function StepReview({
  locale, rental, customer, zones, accepted, onAcceptChange, error,
}: {
  locale: Locale;
  rental: RentalDraft;
  customer: CustomerDraft;
  zones: DeliveryZone[];
  accepted: boolean;
  onAcceptChange: (next: boolean) => void;
  error?: string;
}) {
  const zoneName = (slug: string) => {
    const zone = zones.find((z) => z.slug === slug);
    if (!zone) return slug;
    return locale === "id" ? zone.name_id : zone.name_en;
  };

  const rows: Array<{ label: string; value: React.ReactNode }> = [
    {
      label: t(locale, { en: "Service", id: "Layanan" }),
      value: SERVICE_LABELS[rental.serviceType as ServiceType][locale],
    },
    {
      label: t(locale, { en: "Pick-up", id: "Pengambilan" }),
      value: `${fmtDateTime(rental.startAt, locale)} · ${zoneName(rental.pickupZone)}${
        rental.pickupAddress ? `, ${rental.pickupAddress}` : ""
      }`,
    },
    {
      label: t(locale, { en: "Return", id: "Pengembalian" }),
      value: `${fmtDateTime(rental.endAt, locale)} · ${zoneName(rental.returnZone)}${
        rental.returnAddress ? `, ${rental.returnAddress}` : ""
      }`,
    },
    { label: t(locale, { en: "Name", id: "Nama" }), value: customer.fullName },
    { label: t(locale, { en: "Email", id: "Email" }), value: customer.email },
    { label: "WhatsApp", value: customer.whatsapp },
    { label: t(locale, { en: "Country", id: "Negara" }), value: customer.country },
  ];

  if (customer.flightNumber) {
    rows.push({
      label: t(locale, { en: "Flight", id: "Penerbangan" }),
      value: customer.flightNumber,
    });
  }
  if (customer.note) {
    rows.push({
      label: t(locale, { en: "Notes", id: "Catatan" }),
      value: customer.note,
    });
  }

  return (
    <div className="space-y-8">
      <dl className="grid gap-px overflow-hidden rounded-[14px] border bg-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="bg-card grid gap-1 p-4 sm:grid-cols-[180px_1fr] sm:gap-4"
          >
            <dt className="text-muted-foreground text-sm">{row.label}</dt>
            <dd className="text-[15px] font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="card bg-secondary/40 p-5">
        <div className="flex items-start gap-3">
          <Checkbox
            id="bk-terms"
            checked={accepted}
            onCheckedChange={(v) => onAcceptChange(v === true)}
            className="mt-0.5 cursor-pointer"
            aria-describedby={error ? "bk-terms-error" : undefined}
            aria-invalid={error ? true : undefined}
            /* The visible label is this same sentence, but its two links
               fall out of the computed accessible name, so the control
               announced as "I have read and accept the and the ,
               including the processing of my personal data", a consent
               box with the two things being consented to missing.
               Spelling it out here keeps the announcement whole; the
               label still toggles on click and the links still open. */
            aria-label={t(locale, {
              en: "I have read and accept the rental terms and the privacy policy, including the processing of my personal data for this booking.",
              id: "Saya telah membaca dan menyetujui ketentuan sewa serta kebijakan privasi, termasuk pemrosesan data pribadi saya untuk pemesanan ini.",
            })}
          />
          <Label
            htmlFor="bk-terms"
            className="block min-w-0 cursor-pointer text-[15px] leading-relaxed font-normal"
          >
            {t(locale, {
              en: "I have read and accept the",
              id: "Saya telah membaca dan menyetujui",
            })}{" "}
            <Link
              href={href(locale, "/terms")}
              target="_blank"
              className="text-primary underline underline-offset-4"
            >
              {t(locale, { en: "rental terms", id: "ketentuan sewa" })}
            </Link>{" "}
            {t(locale, { en: "and the", id: "serta" })}{" "}
            <Link
              href={href(locale, "/privacy")}
              target="_blank"
              className="text-primary underline underline-offset-4"
            >
              {t(locale, { en: "privacy policy", id: "kebijakan privasi" })}
            </Link>
            {t(locale, {
              en: ", including the processing of my personal data for this booking.",
              id: ", termasuk pemrosesan data pribadi saya untuk pemesanan ini.",
            })}
          </Label>
        </div>

        {error && (
          <p
            id="bk-terms-error"
            role="alert"
            className="text-destructive mt-3 flex items-start gap-2 text-sm"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </p>
        )}
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed">
        {t(locale, {
          en: "Submitting places a 60 minute hold on this exact vehicle. Nothing is charged now. We confirm on WhatsApp, usually within ten minutes during operating hours.",
          id: "Mengirim pesanan akan menahan kendaraan ini selama 60 menit. Belum ada penagihan sekarang. Kami konfirmasi lewat WhatsApp, biasanya dalam sepuluh menit selama jam operasional.",
        })}
      </p>
    </div>
  );
}
