import { VehicleCard } from "@/components/fleet/vehicle-card";
import { FeaturedCar } from "@/components/home/fleet-lineup/featured-car";
import { SectionHeading } from "@/components/site/section-heading";
import type { FleetCard } from "@/lib/data/repo";
import { t, type Locale } from "@/lib/i18n";

/** Every car with its price, straight after the search. PRD HP-04. */
export function FleetLineup({
  locale,
  cards,
}: {
  locale: Locale;
  cards: FleetCard[];
}) {
  const [lead, ...others] = cards;

  return (
    <section className="py-section lg:py-section-lg">
      <div className="shell">
        <SectionHeading
          title={t(locale, { en: "The cars and what they cost", id: "Armada dan harganya" })}
          lede={t(locale, {
            en: "Prices are per car per day. With a driver, fuel, tolls and parking are included.",
            id: "Harga per mobil per hari. Dengan sopir berarti sudah termasuk BBM, tol, dan parkir.",
          })}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14">
          <div className="sm:col-span-2">
            <FeaturedCar locale={locale} card={lead} />
          </div>
          {others.map((card) => (
            <VehicleCard
              key={card.vehicle.id}
              locale={locale}
              vehicle={card.vehicle}
              image={card.image}
              rates={card.rates}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
