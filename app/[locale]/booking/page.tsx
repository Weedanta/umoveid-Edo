import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BookingFlow } from "@/components/booking/booking-flow";
import { getAddons, getDeliveryZones, getPricingRules, getVehicleBySlug, getVehicleImages } from "@/lib/data/repo";
import { witaInputAt } from "@/lib/dates";
import { href, isLocale, t, type Locale } from "@/lib/i18n";
import type { ServiceType } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking",
  robots: { index: false, follow: false },
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Tomorrow 10:00 Bali time through the model's minimum stay. */
function fallbackRange(minDays: number) {
  return {
    from: witaInputAt(1, 10),
    to: witaInputAt(1 + Math.max(minDays, 3), 10),
  };
}

export default async function BookingPage({
  params,
  searchParams,
}: PageProps<"/[locale]/booking">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const lang = locale as Locale;
  const sp = await searchParams;
  const slug = first(sp.vehicle);

  /* No vehicle chosen yet means the visitor jumped straight here.
     Send them to the catalog rather than showing an empty form. */
  if (!slug) redirect(href(lang, "/fleet"));

  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const [rules, addons, zones, images] = await Promise.all([
    getPricingRules(vehicle.id),
    getAddons(),
    getDeliveryZones(),
    getVehicleImages(vehicle.id),
  ]);

  const available = Array.from(new Set(rules.map((r) => r.service_type)));
  const requested = first(sp.service) as ServiceType | undefined;
  const serviceType =
    requested && available.includes(requested)
      ? requested
      : (available[0] as ServiceType);

  const range = fallbackRange(vehicle.min_rental_days);
  const zoneSlug = first(sp.zone) ?? zones[0]?.slug ?? "ngurah-rai";

  return (
    <section className="pt-28 pb-section lg:pt-36 lg:pb-section-lg">
      <div className="shell">
        <p className="eyebrow">
          {t(lang, { en: "Booking", id: "Pemesanan" })}
        </p>
        <h1 className="font-display text-headline mt-3">
          {vehicle.brand} {vehicle.model}
        </h1>
        <p className="text-muted-foreground mt-3 max-w-2xl">
          {t(lang, {
            en: "Three steps, no account, and the total stays visible the whole way through.",
            id: "Tiga langkah, tanpa akun, dan totalnya tetap terlihat dari awal sampai akhir.",
          })}
        </p>

        <div className="mt-12">
          <BookingFlow
            locale={lang}
            vehicle={vehicle}
            image={images[0]?.url ?? ""}
            rules={rules}
            addons={addons}
            zones={zones}
            initial={{
              serviceType,
              startAt: first(sp.from) ?? range.from,
              endAt: first(sp.to) ?? range.to,
              pickupZone: zoneSlug,
              returnZone: zoneSlug,
              pickupAddress: "",
              returnAddress: "",
              addons: {},
            }}
          />
        </div>
      </div>
    </section>
  );
}
