import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PosterName } from "@/components/fleet/poster-name";
import { RatePair } from "@/components/fleet/rate-pair";
import { vehicleSummary } from "@/components/fleet/vehicle-card";
import type { FleetCard } from "@/lib/data/repo";
import { href, t, type Locale } from "@/lib/i18n";

/**
 * The lead car as one large poster. The photograph sits behind the copy
 * on a wide screen and between name and price on a phone, where text
 * over a car would cover the car.
 */
export function FeaturedCar({ locale, card }: { locale: Locale; card: FleetCard }) {
  const { vehicle, image, rates } = card;

  return (
    <article className="card relative isolate flex flex-col overflow-hidden lg:min-h-[43rem] lg:justify-between lg:p-12">
      <h3 className="p-5 sm:p-6 lg:p-0">
        <PosterName
          vehicle={vehicle}
          className="text-[clamp(4.5rem,19vw,7rem)] lg:text-[clamp(7rem,12vw,10.5rem)]"
        />
      </h3>

      <div className="relative -z-10 aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
        <Image
          src={image}
          alt={`${vehicle.brand} ${vehicle.model}`}
          fill
          sizes="(min-width: 1280px) 1200px, 100vw"
          className="object-cover lg:object-[70%_50%]"
        />
        <div className="absolute inset-0 hidden bg-linear-to-r from-ink-950/95 via-ink-950/55 via-40% to-transparent to-75% lg:block" />
      </div>

      <div className="p-5 sm:p-6 lg:max-w-md lg:p-0">
        <p className="text-body">{vehicleSummary(vehicle, locale)}</p>
        <p className="text-fg-muted text-body mt-1">
          {t(locale, { en: vehicle.highlight_en, id: vehicle.highlight_id })}
        </p>
        <RatePair
          locale={locale}
          rates={rates}
          className="mt-6"
          figureClassName="text-3xl"
        />
        <Button asChild size="lg" className="mt-7 h-12 px-6 text-[15px]">
          <Link href={href(locale, `/fleet/${vehicle.slug}`)}>
            {t(locale, {
              en: `See the ${vehicle.brand} ${vehicle.model}`,
              id: `Lihat ${vehicle.brand} ${vehicle.model}`,
            })}
          </Link>
        </Button>
      </div>
    </article>
  );
}
