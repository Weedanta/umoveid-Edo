"use client";

import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { t, type Locale } from "@/lib/i18n";
import type { DeliveryZone } from "@/lib/types";
import { cn, idr } from "@/lib/utils";

export function zoneName(zone: DeliveryZone, locale: Locale) {
  return locale === "id" ? zone.name_id : zone.name_en;
}

function landmark(zone: DeliveryZone, locale: Locale) {
  return locale === "id" ? zone.landmark_id : zone.landmark_en;
}

type ZonePrice = "delivery" | "transfer";

/** Drive time from Ngurah Rai, which is where most arrivals start. */
function eta(zone: DeliveryZone, locale: Locale) {
  if (zone.eta_minutes === 0) {
    return t(locale, { en: "At the terminal", id: "Di terminal" });
  }
  return t(locale, {
    en: `${zone.eta_minutes} min from the airport`,
    id: `${zone.eta_minutes} mnt dari bandara`,
  });
}

/** What the row costs: the transfer fare, or the car delivery fee. */
function priceLabel(zone: DeliveryZone, price: ZonePrice, locale: Locale) {
  if (price === "transfer") return idr(zone.transfer_fare);
  if (zone.fee === 0) return t(locale, { en: "No delivery fee", id: "Antar gratis" });
  return `+ ${idr(zone.fee)}`;
}

/**
 * Pick-up and drop-off area picker.
 *
 * "Nusa Dua / Jimbaran" is a line of text to anyone who has been to
 * Bali and nothing at all to anyone who has not. Each row therefore
 * carries a photo of the area, the neighbourhoods it covers, the drive
 * from the airport and what it costs.
 *
 * The trigger stays a single line. The detail is what helps during the
 * choice; once the choice is made it is noise, and the control sits in
 * a search bar that has no room for a second row.
 */
export function ZoneSelect({
  locale,
  zones,
  value,
  onChange,
  price = "delivery",
  id,
  className,
}: {
  locale: Locale;
  zones: DeliveryZone[];
  value: string;
  onChange: (slug: string) => void;
  price?: ZonePrice;
  id?: string;
  className?: string;
}) {
  const selected = zones.find((z) => z.slug === value);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className={className}>
        <SelectValue>{selected ? zoneName(selected, locale) : null}</SelectValue>
      </SelectTrigger>

      <SelectContent className="w-[min(23rem,calc(100vw-2rem))] p-1">
        {zones.map((zone) => (
          <SelectItem
            key={zone.slug}
            value={zone.slug}
            textValue={zoneName(zone, locale)}
            className="items-start gap-3 rounded-lg p-2 pr-8"
          >
            <span className="flex min-w-0 flex-1 items-center gap-3">
              <Image
                src={zone.photo_url}
                alt=""
                width={48}
                height={48}
                sizes="48px"
                className="size-12 shrink-0 rounded-md object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[14px] font-medium">
                    {zoneName(zone, locale)}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-[11.5px] whitespace-nowrap",
                      price === "delivery" && zone.fee === 0 ? "text-muted-foreground" : "text-foreground/80",
                    )}
                  >
                    {priceLabel(zone, price, locale)}
                  </span>
                </span>
                <span className="text-muted-foreground mt-0.5 block truncate text-[12px] leading-snug">
                  {landmark(zone, locale)}
                </span>
                <span className="text-muted-foreground/70 mt-0.5 block text-[11px]">
                  {eta(zone, locale)}
                </span>
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
