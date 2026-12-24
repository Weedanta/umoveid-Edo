import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { getService } from "@/lib/content/services";
import {
  chrome, href, SERVICE_SLUGS, t, type Copy, type Locale, type ServiceSlug,
} from "@/lib/i18n";
import type { DeliveryZone, DurationUnit, PricingRule, ServiceType } from "@/lib/types";
import { idr } from "@/lib/utils";

const BLURB: Record<ServiceSlug, Copy> = {
  "car-rental": {
    en: "By the day, delivered to your hotel or villa.",
    id: "Harian, diantar ke hotel atau villa Anda.",
  },
  "airport-transfer": {
    en: "Met in the arrivals hall, one fixed fare per area.",
    id: "Dijemput di ruang kedatangan, satu tarif tetap per area.",
  },
  "private-driver": {
    en: "Twelve hours with a driver, fuel, tolls and parking included.",
    id: "Dua belas jam bersama sopir, sudah termasuk BBM, tol, dan parkir.",
  },
  "tour-package": {
    en: "Set day routes around Bali, priced per vehicle.",
    id: "Rute harian keliling Bali, dihitung per kendaraan.",
  },
  "corporate-travel": {
    en: "Several cars for events and conferences, with a tax invoice.",
    id: "Banyak mobil untuk acara dan konferensi, dengan faktur pajak.",
  },
  "long-term-rental": {
    en: "One to twelve months, servicing and insurance included.",
    id: "Satu sampai dua belas bulan, termasuk servis dan asuransi.",
  },
};

function lowest(prices: number[]) {
  return prices.length > 0 ? Math.min(...prices) : null;
}

/** Starting prices read from the live rate card, never typed in here. */
function startingPrices(rules: PricingRule[], zones: DeliveryZone[]) {
  const rate = (unit: DurationUnit, service?: ServiceType) =>
    lowest(
      rules
        .filter((r) => r.duration_unit === unit && (!service || r.service_type === service))
        .map((r) => r.price),
    );

  return {
    "car-rental": rate("daily"),
    "airport-transfer": lowest(zones.map((z) => z.transfer_fare)),
    "private-driver": rate("daily", "with_driver"),
    "tour-package": lowest((getService("tour-package")?.packages ?? []).map((p) => p.price)),
    "corporate-travel": null,
    "long-term-rental": rate("monthly"),
  } satisfies Record<ServiceSlug, number | null>;
}

/** The six services as a price list. PRD HP-03. */
export function ServicesList({
  locale,
  rules,
  zones,
}: {
  locale: Locale;
  rules: PricingRule[];
  zones: DeliveryZone[];
}) {
  const from = startingPrices(rules, zones);

  return (
    <section className="border-t py-section lg:py-section-lg">
      <div className="shell">
        <SectionHeading
          title={t(locale, { en: "What we can do for you", id: "Layanan kami" })}
        />

        <ul className="mt-10 border-b lg:mt-14">
          {SERVICE_SLUGS.map((slug) => (
            <li key={slug}>
              <Link
                href={href(locale, `/services/${slug}`)}
                className="group grid gap-x-8 gap-y-1.5 border-t py-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_12rem_1.5rem] lg:items-center lg:py-8"
              >
                <h3 className="text-row group-hover:text-primary transition-colors">
                  {t(locale, chrome.services[slug])}
                </h3>
                <p className="text-fg-muted text-body">{t(locale, BLURB[slug])}</p>
                <p className="tnum text-body mt-1 font-semibold lg:mt-0 lg:text-right">
                  {from[slug] === null
                    ? t(locale, { en: "By quote", id: "Lewat penawaran" })
                    : `${t(locale, chrome.common.from)} ${idr(from[slug])}`}
                </p>
                <ArrowRight
                  aria-hidden
                  className="text-fg-faint group-hover:text-primary hidden size-5 transition-colors lg:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
