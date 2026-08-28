import Image from "next/image";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { fmtDate } from "@/lib/dates";
import { href, t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { UnavailableVehicle } from "@/lib/types";

/**
 * Models that exist but are committed for the chosen range. PRD SR-05.
 *
 * Kept below the fold and visually quieter than the available results,
 * but present: someone who came specifically for the Denza D9 needs to
 * see that it exists and when it frees up, not conclude the fleet is
 * smaller than it is.
 */
export function UnavailableList({
  locale,
  items,
}: {
  locale: Locale;
  items: UnavailableVehicle[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="mt-14">
      <h2 className="text-lg font-bold">
        {t(locale, {
          en: "Booked out on these dates",
          id: "Penuh pada tanggal ini",
        })}
      </h2>
      <p className="text-muted-foreground mt-1.5 text-sm">
        {t(locale, {
          en: "Still in the fleet, just committed. Here is when each one comes free.",
          id: "Tetap ada di armada, hanya sedang terpakai. Berikut kapan masing-masing kosong lagi.",
        })}
      </p>

      <ul className="mt-6 space-y-3">
        {items.map((item) => (
          <li key={item.vehicle.id}>
            <Link
              href={href(locale, `/fleet/${item.vehicle.slug}`)}
              className="card card-hover flex items-center gap-4 p-3 pr-5"
            >
              <div className="bg-secondary relative size-20 shrink-0 overflow-hidden rounded-lg sm:size-24">
                <Image
                  src={item.primary_image}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover opacity-45 grayscale"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.12em] uppercase">
                  {locale === "id" ? item.category.name_id : item.category.name_en}
                </p>
                <h3 className="mt-1 truncate font-semibold">
                  {item.vehicle.brand} {item.vehicle.model}
                </h3>
                {item.next_free_at && (
                  <p className="text-primary mt-1.5 flex items-center gap-1.5 text-xs">
                    <CalendarClock className="size-3.5 shrink-0" aria-hidden />
                    {t(locale, { en: "Free from", id: "Kosong mulai" })}{" "}
                    <time dateTime={item.next_free_at}>
                      {fmtDate(item.next_free_at, locale)}
                    </time>
                  </p>
                )}
              </div>

              <div className="hidden shrink-0 text-right sm:block">
                <p className="text-muted-foreground text-xs">
                  {t(locale, { en: "From", id: "Mulai" })}
                </p>
                <p className="tnum text-muted-foreground font-semibold">
                  {idr(item.daily_rate)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
