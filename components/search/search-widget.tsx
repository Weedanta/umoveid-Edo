"use client";

import { useState } from "react";
import { MonthlyPanel } from "@/components/search/monthly-panel";
import { RentalFields, type RentalSearch } from "@/components/search/rental-fields";
import { ServiceTabs } from "@/components/search/service-tabs";
import { TransferFields } from "@/components/search/transfer-fields";
import type { Locale } from "@/lib/i18n";
import type { SearchService } from "@/lib/search";
import type { DeliveryZone } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SearchWidgetProps {
  locale: Locale;
  zones: DeliveryZone[];
  /** Floating dock over the hero photo, or a flat card on inner pages. */
  variant?: "hero" | "inline";
  initial?: RentalSearch & { service?: SearchService };
}

/**
 * Where every booking starts. PRD HP-02 and SR-06.
 *
 * The tab decides what is asked, because the services need different
 * answers: a rental needs dates, an airport transfer needs a landing
 * time, a monthly contract needs a quote.
 */
export function SearchWidget({
  locale,
  zones,
  variant = "hero",
  initial,
}: SearchWidgetProps) {
  const [service, setService] = useState<SearchService>(
    initial?.service ?? "with_driver",
  );
  const hero = variant === "hero";
  const tabs = <ServiceTabs locale={locale} value={service} onChange={setService} />;

  return (
    <div className="relative w-full">
      {hero && (
        <div className="bg-ink-950/65 absolute left-1/2 -top-5 z-10 w-fit max-w-full -translate-x-1/2 rounded-full border border-white/10 p-1 backdrop-blur-2xl">
          {tabs}
        </div>
      )}

      <div
        className={cn(
          "rounded-[24px] border p-2",
          hero
            ? "bg-ink-950/60 border-white/10 pt-9 backdrop-blur-2xl"
            : "border-ink-700 bg-ink-900 space-y-2",
        )}
      >
        {!hero && tabs}
        <div role="tabpanel" id="search-panel" aria-labelledby={`search-tab-${service}`}>
          {service === "airport_transfer" ? (
            <TransferFields locale={locale} zones={zones} />
          ) : service === "long_term" ? (
            <MonthlyPanel locale={locale} />
          ) : (
            <RentalFields
              locale={locale}
              zones={zones}
              service={service}
              initial={initial}
            />
          )}
        </div>
      </div>
    </div>
  );
}
