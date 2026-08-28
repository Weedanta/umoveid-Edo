import { Clock, MapPin, UsersRound } from "lucide-react";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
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
    <StaggerGroup className="grid gap-5 lg:grid-cols-2" selector=":scope > article">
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

          <footer className="mt-7 flex items-baseline justify-between gap-4 border-t pt-5">
            <span className="text-muted-foreground text-xs tracking-[0.14em] uppercase">
              {t(locale, { en: "Per vehicle", id: "Per kendaraan" })}
            </span>
            <span className="tnum text-xl font-bold">{idr(pack.price)}</span>
          </footer>
        </article>
      ))}
    </StaggerGroup>
  );
}
