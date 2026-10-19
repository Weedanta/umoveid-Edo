import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Fuel, Gauge, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { href, t, type Locale } from "@/lib/i18n";
import { idr, cn } from "@/lib/utils";
import type { ServiceType, Vehicle } from "@/lib/types";

const FUEL_LABEL: Record<Vehicle["fuel_type"], { en: string; id: string }> = {
  electric: { en: "Electric", id: "Listrik" },
  hybrid: { en: "Hybrid", id: "Hibrida" },
  diesel: { en: "Diesel", id: "Diesel" },
  petrol: { en: "Petrol", id: "Bensin" },
};

const BADGE_LABEL = {
  signature: { en: "Signature", id: "Unggulan" },
  new: { en: "New arrival", id: "Unit baru" },
  group: { en: "Group", id: "Rombongan" },
} as const;

interface VehicleCardProps {
  locale: Locale;
  vehicle: Vehicle;
  image: string;
  categoryName: string;
  fromRate: number;
  /** Which service `fromRate` buys. Omitted on the search page, where a
      concrete total is shown instead of a headline rate. */
  fromService?: ServiceType | null;
  /** Passed through to the detail page so the date range survives. */
  query?: string;
  /** Total for the searched range, shown instead of the daily rate. */
  computed?: { days: number; subtotal: number };
  unitsLeft?: number;
  className?: string;
}

/**
 * The fleet card, used on the homepage, the catalog and the search page.
 *
 * The price is always on the card. PRD 1.3 notes U-Move already promises
 * "Transparent Pricing" in its own material, so hiding a number behind a
 * "contact us" button would contradict the brand on its own website.
 */
export function VehicleCard({
  locale,
  vehicle,
  image,
  categoryName,
  fromRate,
  fromService,
  query,
  computed,
  unitsLeft,
  className,
}: VehicleCardProps) {
  const name = `${vehicle.brand} ${vehicle.model}`;
  const to = href(locale, `/fleet/${vehicle.slug}`) + (query ? `?${query}` : "");

  return (
    <article
      className={cn(
        "group card card-hover relative flex flex-col overflow-hidden",
        className,
      )}
    >
      <Link href={to} className="absolute inset-0 z-10" aria-label={name}>
        <span className="sr-only">{name}</span>
      </Link>

      {/* --- photo --- */}
      <div className="bg-secondary relative aspect-[4/3] overflow-hidden">
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <div className="from-card absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t to-transparent" />

        {vehicle.badge && (
          <Badge className="absolute top-3 left-3 z-20 font-semibold">
            {t(locale, BADGE_LABEL[vehicle.badge])}
          </Badge>
        )}

        {typeof unitsLeft === "number" && unitsLeft === 1 && (
          <Badge
            variant="outline"
            className="bg-background/90 text-warn border-warn/40 absolute top-3 right-3 z-20 backdrop-blur"
          >
            {t(locale, { en: "Only 1 left", id: "Sisa 1 unit" })}
          </Badge>
        )}
      </div>

      {/* --- body --- */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-muted-foreground text-xs font-semibold tracking-[0.14em] uppercase">
          {categoryName}
        </p>
        <h3 className="mt-2 text-xl leading-tight font-bold">{name}</h3>
        <p className="text-muted-foreground mt-2 line-clamp-2 text-sm leading-relaxed">
          {t(locale, {
            en: vehicle.highlight_en,
            id: vehicle.highlight_id,
          })}
        </p>

        {/* --- specs --- */}
        <ul className="text-muted-foreground mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
          <Spec icon={<Users className="size-3.5" aria-hidden />}>
            {vehicle.seats}
          </Spec>
          <Spec icon={<Briefcase className="size-3.5" aria-hidden />}>
            {vehicle.luggage}
          </Spec>
          <Spec icon={<Fuel className="size-3.5" aria-hidden />}>
            {t(locale, FUEL_LABEL[vehicle.fuel_type])}
          </Spec>
          <Spec icon={<Gauge className="size-3.5" aria-hidden />}>
            {vehicle.transmission === "automatic"
              ? t(locale, { en: "Auto", id: "Matik" })
              : t(locale, { en: "Manual", id: "Manual" })}
          </Spec>
        </ul>

        {/* --- price --- */}
        <div className="mt-5 flex items-end justify-between border-t pt-4">
          <div>
            {computed ? (
              <>
                <p className="text-muted-foreground text-xs">
                  {computed.days} {t(locale, { en: "days total", id: "hari, total" })}
                </p>
                <p className="tnum text-primary mt-0.5 text-xl font-bold">
                  {idr(computed.subtotal)}
                </p>
              </>
            ) : (
              <>
                <p className="text-muted-foreground text-xs">
                  {t(locale, { en: "From", id: "Mulai" })}
                </p>
                <p className="tnum mt-0.5 text-xl font-bold">
                  {idr(fromRate)}
                  <span className="text-muted-foreground ml-1 text-xs font-medium">
                    /{t(locale, { en: "day", id: "hari" })}
                  </span>
                </p>
                {/* On a model sold both ways the cheapest rate is the
                    self-drive one. Saying so here is the difference
                    between a headline price and a bait price. */}
                {fromService === "self_drive" && (
                  <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
                    {t(locale, {
                      en: "self-drive · with driver costs more",
                      id: "lepas kunci · dengan sopir lebih mahal",
                    })}
                  </p>
                )}
              </>
            )}
          </div>

          <span className="bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-300">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}

function Spec({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-1.5">
      <span className="text-primary/70">{icon}</span>
      {children}
    </li>
  );
}
