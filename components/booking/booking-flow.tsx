"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StepperNav, BOOKING_STEPS } from "@/components/booking/stepper-nav";
import { PriceSummary } from "@/components/booking/price-summary";
import { StepRental, type RentalDraft } from "@/components/booking/step-rental";
import { StepCustomer, type CustomerDraft } from "@/components/booking/step-customer";
import { StepReview } from "@/components/booking/step-review";
import { quote } from "@/lib/pricing";
import { fromWitaInput } from "@/lib/dates";
import { bookingSchema, customerSchema, fieldErrors } from "@/lib/validators";
import { href, t, type Locale } from "@/lib/i18n";
import type {
  Addon,
  DeliveryZone,
  PricingRule,
  ServiceType,
  Vehicle,
} from "@/lib/types";

interface BookingFlowProps {
  locale: Locale;
  vehicle: Vehicle;
  image: string;
  rules: PricingRule[];
  addons: Addon[];
  zones: DeliveryZone[];
  initial: RentalDraft;
}

const EMPTY_CUSTOMER: CustomerDraft = {
  fullName: "",
  email: "",
  whatsapp: "",
  country: "",
  flightNumber: "",
  note: "",
};

/**
 * Three-step booking. PRD 7.1, step four.
 *
 * All state lives here and the individual steps stay presentational.
 * That keeps the price summary in sync with whatever the customer last
 * touched, and makes each step trivial to reason about on its own.
 */
export function BookingFlow({
  locale,
  vehicle,
  image,
  rules,
  addons,
  zones,
  initial,
}: BookingFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [rental, setRental] = useState<RentalDraft>(initial);
  const [customer, setCustomer] = useState<CustomerDraft>(EMPTY_CUSTOMER);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const services = useMemo(
    () => Array.from(new Set(rules.map((r) => r.service_type))) as ServiceType[],
    [rules],
  );

  const startISO = fromWitaInput(rental.startAt);
  const endISO = fromWitaInput(rental.endAt);
  const rangeInvalid = new Date(endISO) <= new Date(startISO);

  const priced = useMemo(
    () =>
      quote({
        vehicle,
        serviceType: rental.serviceType,
        startAt: startISO,
        endAt: rangeInvalid ? startISO : endISO,
        rules,
        addons: addons
          .map((addon) => ({ addon, qty: rental.addons[addon.id] ?? 0 }))
          .filter((row) => row.qty > 0),
        pickupZone: zones.find((z) => z.slug === rental.pickupZone) ?? null,
        returnZone: zones.find((z) => z.slug === rental.returnZone) ?? null,
      }),
    [vehicle, rental, startISO, endISO, rangeInvalid, rules, addons, zones],
  );

  function next() {
    if (step === 0) {
      if (rangeInvalid) {
        toast.error(
          t(locale, {
            en: "Return time must be after pick-up.",
            id: "Waktu pengembalian harus setelah pengambilan.",
          }),
        );
        return;
      }
      setStep(1);
      return;
    }

    if (step === 1) {
      const parsed = customerSchema.safeParse(customer);
      if (!parsed.success) {
        const found = fieldErrors(parsed.error);
        setErrors(
          Object.fromEntries(
            Object.entries(found).map(([key, message]) => [
              `customer.${key}`,
              message,
            ]),
          ),
        );
        toast.error(
          t(locale, {
            en: "Check the highlighted fields.",
            id: "Periksa kolom yang ditandai.",
          }),
        );
        return;
      }
      setErrors({});
      setStep(2);
    }
  }

  async function submit() {
    const payload = {
      vehicleSlug: vehicle.slug,
      serviceType: rental.serviceType,
      startAt: rental.startAt,
      endAt: rental.endAt,
      pickupZoneSlug: rental.pickupZone,
      returnZoneSlug: rental.returnZone,
      pickupAddress: rental.pickupAddress,
      returnAddress: rental.returnAddress,
      addons: Object.entries(rental.addons)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ id, qty })),
      customer,
      termsAccepted: accepted,
    };

    const parsed = bookingSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      /* The availability engine rejected it between quote and submit. */
      if (res.status === 409) {
        toast.error(
          t(locale, {
            en: "Someone just took the last unit for those dates. Try a different range.",
            id: "Unit terakhir untuk tanggal itu baru saja diambil orang lain. Coba rentang lain.",
          }),
        );
        return;
      }
      if (!res.ok) throw new Error(`Booking failed with ${res.status}`);

      const { booking_code } = (await res.json()) as { booking_code: string };
      router.push(href(locale, `/booking/${booking_code}`));
    } catch {
      toast.error(
        t(locale, {
          en: "We could not save that. Please try again, or message us on WhatsApp.",
          id: "Pesanan tidak tersimpan. Coba lagi, atau hubungi kami lewat WhatsApp.",
        }),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
      <div>
        <StepperNav locale={locale} current={step} onJump={setStep} />

        <div className="mt-10">
          <h2 className="text-2xl font-bold">{t(locale, BOOKING_STEPS[step])}</h2>

          <div className="mt-6">
            {step === 0 && (
              <StepRental
                locale={locale}
                draft={rental}
                onChange={(patch) => setRental((prev) => ({ ...prev, ...patch }))}
                services={services}
                zones={zones}
                addons={addons}
              />
            )}
            {step === 1 && (
              <StepCustomer
                locale={locale}
                draft={customer}
                errors={errors}
                showFlight={rental.pickupZone === "ngurah-rai"}
                onChange={(patch) => setCustomer((prev) => ({ ...prev, ...patch }))}
              />
            )}
            {step === 2 && (
              <StepReview
                locale={locale}
                rental={{ ...rental, startAt: startISO, endAt: endISO }}
                customer={customer}
                zones={zones}
                accepted={accepted}
                onAcceptChange={setAccepted}
                error={errors.termsAccepted}
              />
            )}
          </div>

          <div className="mt-10 flex items-center gap-3 border-t pt-6">
            {step > 0 && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => setStep(step - 1)}
                className="h-12 gap-2"
              >
                <ArrowLeft className="size-4" aria-hidden />
                {t(locale, { en: "Back", id: "Kembali" })}
              </Button>
            )}

            {step < 2 ? (
              <Button
                size="lg"
                onClick={next}
                className="h-12 flex-1 gap-2 sm:flex-none sm:px-8"
              >
                {t(locale, { en: "Continue", id: "Lanjut" })}
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={submit}
                disabled={submitting}
                className="h-12 flex-1 gap-2 sm:flex-none sm:px-8"
              >
                {submitting && (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                )}
                {t(locale, { en: "Confirm booking", id: "Konfirmasi pemesanan" })}
              </Button>
            )}
          </div>
        </div>
      </div>

      <PriceSummary
        locale={locale}
        vehicle={vehicle}
        image={image}
        quote={priced}
        serviceType={rental.serviceType}
        startAt={startISO}
        endAt={rangeInvalid ? startISO : endISO}
      />
    </div>
  );
}
