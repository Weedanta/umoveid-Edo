"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { StepperNav, BOOKING_STEPS } from "@/components/booking/stepper-nav";
import { PriceSummary } from "@/components/booking/price-summary";
import { StepRental, type RentalDraft } from "@/components/booking/step-rental";
import { StepCustomer, type CustomerDraft } from "@/components/booking/step-customer";
import { StepReview } from "@/components/booking/step-review";
import { quote } from "@/lib/pricing";
import { fmt, fromWitaInput } from "@/lib/dates";
import { bookingSchema, customerSchema, fieldErrors } from "@/lib/validators";
import { href, t, type Locale } from "@/lib/i18n";
import { useModelAvailability } from "@/lib/use-model-availability";
import { idr } from "@/lib/utils";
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

  /* Days this model has nothing left. Fetched rather than passed in,
     because the page above is rendered before anyone asks for it and
     availability is the one fact on it that goes stale in minutes. */
  const fullDays = useModelAvailability(vehicle.slug);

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

  /* Fully booked days inside the chosen window. Checked here so a clash
     surfaces on step one, instead of as a 409 from the hold endpoint
     after the customer has typed their name, email and passport
     country. The endpoint stays the authority; this is the early
     warning. */
  const clashes = useMemo(() => {
    if (fullDays.size === 0 || rangeInvalid) return [];
    const found: string[] = [];
    const cursor = new Date(startISO);
    const last = new Date(endISO);
    while (cursor <= last) {
      const key = fmt(cursor, "yyyy-MM-dd");
      if (fullDays.has(key)) found.push(key);
      cursor.setDate(cursor.getDate() + 1);
    }
    return found;
  }, [fullDays, startISO, endISO, rangeInvalid]);

  /**
   * Put the cursor on the first field that failed.
   *
   * Validation used to leave focus on the Continue button, which on a
   * keyboard or a screen reader means shift-tabbing back up a six-field
   * form hunting for the one that is wrong. The errors render on the
   * next paint, so this waits a frame before looking for them.
   */
  function focusFirstInvalid() {
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLElement>(
        '[aria-invalid="true"]',
      );
      first?.focus();
      first?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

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
      if (clashes.length > 0) {
        toast.error(
          t(locale, {
            en: "Some days in that window are already fully booked.",
            id: "Ada tanggal di rentang itu yang sudah penuh.",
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
        focusFirstInvalid();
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

  /* Rendered twice: once in the desktop footer row, once in the phone
     action bar. Same handlers, different width behaviour. */
  const primaryAction = (className: string) =>
    step < 2 ? (
      <Button size="lg" onClick={next} className={className}>
        {t(locale, { en: "Continue", id: "Lanjut" })}
        <ArrowRight className="size-4" aria-hidden />
      </Button>
    ) : (
      <Button size="lg" onClick={submit} disabled={submitting} className={className}>
        {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {t(locale, { en: "Confirm booking", id: "Konfirmasi pemesanan" })}
      </Button>
    );

  const summary = (
    <PriceSummary
      locale={locale}
      vehicle={vehicle}
      image={image}
      quote={priced}
      serviceType={rental.serviceType}
      startAt={startISO}
      endAt={rangeInvalid ? startISO : endISO}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
      {/* The bar at the bottom of a phone is 76px plus the safe area, so
          the last field of every step has to clear it. */}
      <div className="pb-28 lg:pb-0">
        <StepperNav locale={locale} current={step} onJump={setStep} />

        <div className="mt-8 lg:mt-10">
          <h2 className="text-xl font-bold sm:text-2xl">
            {t(locale, BOOKING_STEPS[step])}
          </h2>

          <div className="mt-6">
            {step === 0 && (
              <StepRental
                locale={locale}
                draft={rental}
                onChange={(patch) => setRental((prev) => ({ ...prev, ...patch }))}
                services={services}
                zones={zones}
                addons={addons}
                unavailable={fullDays}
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

          {/* --- desktop: the actions sit under the form --- */}
          <div className="mt-10 hidden items-center gap-3 border-t pt-6 lg:flex">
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
            {primaryAction("h-12 gap-2 px-8")}
          </div>
        </div>
      </div>

      {/* --- desktop: the running total, pinned --- */}
      <div className="hidden lg:block">{summary}</div>

      {/* --- phones: the total and the action travel with the scroll ---

          The summary used to be nothing but the second cell of this
          grid, which on a phone put the price at the very bottom of the
          page, below every field. A total nobody sees while filling in
          a form is the same as no total, and it undercuts the
          transparent pricing the brand is built on. PRD 1.3. Here it is
          always on screen, one tap from the full breakdown, with the
          step's action beside it. */}
      <div
        data-action-bar
        className="bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="shell flex items-center gap-3 py-3">
          <Sheet>
            <SheetTrigger asChild>
              <button type="button" className="min-w-0 shrink-0 text-left">
                <span className="text-muted-foreground flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] uppercase">
                  {t(locale, { en: "Total", id: "Total" })}
                  <ChevronUp className="size-3" aria-hidden />
                </span>
                <span className="tnum text-primary block text-lg leading-tight font-bold">
                  {idr(priced.total)}
                </span>
              </button>
            </SheetTrigger>

            <SheetContent
              side="bottom"
              showCloseButton={false}
              className="max-h-[85dvh] gap-0 overflow-y-auto rounded-t-2xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <SheetHeader className="px-0 pt-1 pb-3">
                <SheetTitle>
                  {t(locale, { en: "Price breakdown", id: "Rincian harga" })}
                </SheetTitle>
              </SheetHeader>
              {summary}
            </SheetContent>
          </Sheet>

          {step > 0 && (
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              aria-label={t(locale, { en: "Back", id: "Kembali" })}
              className="ml-auto size-12 shrink-0 p-0"
            >
              <ArrowLeft className="size-4" aria-hidden />
            </Button>
          )}

          {primaryAction("h-12 flex-1 gap-2")}
        </div>
      </div>
    </div>
  );
}
