import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { PosterName } from "@/components/fleet/poster-name";
import { RatePair } from "@/components/fleet/rate-pair";
import { href, t, type Locale } from "@/lib/i18n";
import type { DailyRates } from "@/lib/pricing";
import type { Vehicle } from "@/lib/types";
import { idr } from "@/lib/utils";

const FUEL_LABEL: Record<Vehicle["fuel_type"], { en: string; id: string }> = {
  electric: { en: "electric", id: "listrik" },
  hybrid: { en: "hybrid", id: "hibrida" },
  diesel: { en: "diesel", id: "diesel" },
  petrol: { en: "petrol", id: "bensin" },
};

/** "7 seats, 4 large bags, electric" in the active language. */
export function vehicleSummary(vehicle: Vehicle, locale: Locale) {
  return t(locale, {
    en: `${vehicle.seats} seats, ${vehicle.luggage} large bags, ${FUEL_LABEL[vehicle.fuel_type].en}`,
    id: `${vehicle.seats} kursi, ${vehicle.luggage} koper besar, ${FUEL_LABEL[vehicle.fuel_type].id}`,
  });
}

interface VehicleCardProps {
  locale: Locale;
  vehicle: Vehicle;
  image: string;
  /** Printed when no dates are chosen yet. */
  rates?: DailyRates;
  /** The bill for the searched dates. Replaces the daily rates. */
  computed?: { days: number; subtotal: number };
  /** Passed through to the detail page so the search survives. */
  query?: string;
  unitsLeft?: number;
}

/**
 * The fleet card, on the homepage, the catalog and the search page.
 *
 * Composed like the Instagram posters: name first, car under it, price
 * at the foot. The whole card is one link.
 */
export function VehicleCard({
  locale,
  vehicle,
  image,
  rates,
  computed,
  query,
  unitsLeft,
}: VehicleCardProps) {
  const name = `${vehicle.brand} ${vehicle.model}`;
  const to = href(locale, `/fleet/${vehicle.slug}`) + (query ? `?${query}` : "");

  return (
    <article className="card card-hover group relative flex flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-3 p-5 sm:p-6">
        <h3>
          <Link href={to} aria-label={name} className="after:absolute after:inset-0 after:z-10">
            <PosterName vehicle={vehicle} className="text-[2.25rem] sm:text-[2.5rem]" />
          </Link>
        </h3>
        {unitsLeft === 1 && (
          <Badge variant="outline" className="text-warn border-warn/40">
            {t(locale, { en: "Last one", id: "Sisa 1 unit" })}
          </Badge>
        )}
      </div>

      <div className="bg-secondary relative aspect-[16/10] overflow-hidden">
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[15px]">{vehicleSummary(vehicle, locale)}</p>
        <p className="text-muted-foreground mt-1 text-[15px] leading-relaxed">
          {t(locale, { en: vehicle.highlight_en, id: vehicle.highlight_id })}
        </p>

        {rates && (
          <RatePair locale={locale} rates={rates} className="mt-auto pt-5" />
        )}
        {computed && (
          <p className="text-muted-foreground mt-auto pt-5 text-sm">
            <span className="tnum text-foreground block text-2xl font-bold">
              {idr(computed.subtotal)}
            </span>
            {t(locale, {
              en: `total for ${computed.days} ${computed.days > 1 ? "days" : "day"}`,
              id: `total ${computed.days} hari`,
            })}
          </p>
        )}
      </div>
    </article>
  );
}
