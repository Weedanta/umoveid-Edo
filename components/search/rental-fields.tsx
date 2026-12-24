"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DateRangeField } from "@/components/search/date-range-field";
import { DOCK_CELL, DockCell } from "@/components/search/dock-cell";
import { ZoneSelect } from "@/components/search/zone-select";
import { Button } from "@/components/ui/button";
import { witaInputAt } from "@/lib/dates";
import { href, t, type Locale } from "@/lib/i18n";
import type { RentalService } from "@/lib/search";
import type { DeliveryZone } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface RentalSearch {
  from?: string;
  to?: string;
  zone?: string;
}

/**
 * Dates and pick-up area, then the results page.
 *
 * Everything goes into the URL, so a result can be bookmarked or sent to
 * a travel companion and still show the same dates and area.
 */
export function RentalFields({
  locale,
  zones,
  service,
  initial,
}: {
  locale: Locale;
  zones: DeliveryZone[];
  service: RentalService;
  initial?: RentalSearch;
}) {
  const router = useRouter();
  const [range, setRange] = useState(() => ({
    from: initial?.from ?? witaInputAt(1, 10),
    to: initial?.to ?? witaInputAt(4, 10),
  }));
  const [zone, setZone] = useState(initial?.zone ?? zones[0]?.slug ?? "");
  const invalid = new Date(range.to) <= new Date(range.from);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (invalid) return;
    const query = new URLSearchParams({ service, ...range, zone });
    router.push(`${href(locale, "/search")}?${query}`);
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-2 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_auto]"
    >
      <DateRangeField
        locale={locale}
        from={range.from}
        to={range.to}
        onChange={setRange}
        className={cn(DOCK_CELL, "md:col-span-2 xl:col-span-1")}
      />

      <DockCell
        label={t(locale, { en: "Pick-up area", id: "Area penjemputan" })}
        htmlFor="sw-zone"
      >
        <ZoneSelect
          locale={locale}
          zones={zones}
          value={zone}
          onChange={setZone}
          id="sw-zone"
          className="!h-9 w-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </DockCell>

      <Button
        type="submit"
        size="lg"
        disabled={invalid}
        className="h-14 rounded-xl text-base font-semibold xl:h-auto xl:px-8"
      >
        {t(locale, { en: "Find a car", id: "Cari mobil" })}
      </Button>

      {invalid && (
        <p role="alert" className="text-danger px-2 text-sm md:col-span-full">
          {t(locale, {
            en: "The return has to fall after the collection.",
            id: "Waktu pengembalian harus setelah waktu pengambilan.",
          })}
        </p>
      )}
    </form>
  );
}
