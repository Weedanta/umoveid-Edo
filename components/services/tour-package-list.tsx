import { Clock, MapPin, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import { tourEnquiry } from "@/lib/whatsapp";
import type { TourPackage } from "@/lib/content/services";

/**
 * The four set routes. PRD SV-04.
 *
 * Each card carries the whole itinerary rather than a teaser and a
 * "read more", because the stops are the product and hiding them behind
 * a second click only makes the page look like every other tour site.
 */
export function TourPackageList({
  locale,
  packages,
}: {
  locale: Locale;
  packages: TourPackage[];
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {packages.map((pack) => (
        <article key={pack.id} className="card card-hover flex flex-col p-7">
          <header>
            <h3 className="text-xl font-bold">{t(locale, pack.name)}</h3>
            <p className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="inline-flex items-center gap-2">
                <Clock className="text-primary size-4" aria-hidden />
                {t(locale, pack.duration)}
              </span>
              <span className="inline-flex items-center gap-2">
                <UsersRound className="text-primary size-4" aria-hidden />
                {t(locale, pack.vehicleNote)}
              </span>
            </p>
          </header>

          <div className="rule my-6" />

          <ul className="flex-1 space-y-3">
            {pack.stops.map((stop) => (
              <li key={stop.en} className="flex items-start gap-3 text-[15px] leading-relaxed">
                <MapPin
                  className="text-muted-foreground mt-0.5 size-4 shrink-0"
                  aria-hidden
                />
                <span>{t(locale, stop)}</span>
              </li>
            ))}
          </ul>

          <footer className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t pt-5">
            <p className="text-muted-foreground text-sm">
              {t(locale, { en: "Per vehicle", id: "Per kendaraan" })}
              <span className="tnum text-foreground block text-xl font-bold">
                {idr(pack.price)}
              </span>
            </p>
            <Button asChild className="h-11 px-5 text-[15px]">
              <a
                href={tourEnquiry(t(locale, pack.name), pack.price, locale)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(locale, { en: "Book this route", id: "Pesan rute ini" })}
              </a>
            </Button>
          </footer>
        </article>
      ))}
    </div>
  );
}
