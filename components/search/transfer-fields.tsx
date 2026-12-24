"use client";

import { useState } from "react";
import { DockCell } from "@/components/search/dock-cell";
import { ZoneSelect, zoneName } from "@/components/search/zone-select";
import { Button } from "@/components/ui/button";
import { fromWitaInput, isWitaInput, witaInputAt } from "@/lib/dates";
import { t, type Locale } from "@/lib/i18n";
import type { DeliveryZone } from "@/lib/types";
import { idr } from "@/lib/utils";
import { transferEnquiry } from "@/lib/whatsapp";

/**
 * Airport transfer: landing time, destination, fixed fare.
 *
 * There is no car to choose and no return date, so this skips the
 * results page and opens a WhatsApp message that already holds the
 * answers. We still need the flight number, and that is asked there.
 */
export function TransferFields({
  locale,
  zones,
}: {
  locale: Locale;
  zones: DeliveryZone[];
}) {
  const destinations = zones.filter((zone) => zone.slug !== "ngurah-rai");
  const [arrival, setArrival] = useState(() => witaInputAt(1, 14));
  const [slug, setSlug] = useState(destinations[0]?.slug ?? "");

  const zone = destinations.find((item) => item.slug === slug);
  const label = t(locale, { en: "Book on WhatsApp", id: "Pesan lewat WhatsApp" });
  const buttonClass = "h-14 rounded-xl text-base font-semibold md:col-span-2 xl:col-span-1 xl:h-auto xl:px-8";

  return (
    <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-[1fr_1.2fr_auto]">
      <DockCell
        label={t(locale, { en: "Landing at (Bali time)", id: "Waktu mendarat (WITA)" })}
        htmlFor="tf-arrival"
      >
        <input
          id="tf-arrival"
          type="datetime-local"
          value={arrival}
          onChange={(event) => setArrival(event.target.value)}
          className="h-9 w-full bg-transparent text-[15px] [color-scheme:dark] outline-none"
        />
      </DockCell>

      <DockCell
        label={t(locale, { en: "Going to", id: "Tujuan" })}
        htmlFor="tf-zone"
        aside={
          zone && (
            <span className="tnum text-[15px] font-semibold" aria-live="polite">
              {idr(zone.transfer_fare)}
            </span>
          )
        }
      >
        <ZoneSelect
          locale={locale}
          zones={destinations}
          value={slug}
          onChange={setSlug}
          price="transfer"
          id="tf-zone"
          className="!h-9 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </DockCell>

      {zone && isWitaInput(arrival) ? (
        <Button asChild size="lg" className={buttonClass}>
          <a
            href={transferEnquiry(
              {
                arrival: fromWitaInput(arrival),
                destination: zoneName(zone, locale),
                fare: zone.transfer_fare,
              },
              locale,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        </Button>
      ) : (
        <Button size="lg" disabled className={buttonClass}>
          {label}
        </Button>
      )}
    </div>
  );
}
