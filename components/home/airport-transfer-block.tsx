import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/site/section-heading";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/ui/responsive-table";
import { href, t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { DeliveryZone } from "@/lib/types";

/**
 * Airport transfer fares. PRD HP-07.
 *
 * A flat table, no calculator. Someone landing at Ngurah Rai at 22:40
 * wants one number for their hotel area, and they want it without
 * filling in a form first.
 */
export function AirportTransferBlock({
  locale,
  zones,
}: {
  locale: Locale;
  zones: DeliveryZone[];
}) {
  const destinations = zones.filter((z) => z.slug !== "ngurah-rai");

  const columns: TableColumn<DeliveryZone>[] = [
    {
      key: "destination",
      primary: true,
      header: t(locale, { en: "Destination", id: "Tujuan" }),
      cell: (zone) => (locale === "id" ? zone.name_id : zone.name_en),
    },
    {
      key: "drive",
      align: "right",
      header: t(locale, { en: "Drive", id: "Tempuh" }),
      cell: (zone) => (
        <span className="text-muted-foreground">
          {zone.eta_minutes} {t(locale, { en: "min", id: "mnt" })}
        </span>
      ),
    },
    {
      key: "fare",
      align: "right",
      header: t(locale, { en: "Fare", id: "Tarif" }),
      cell: (zone) => (
        <span className="font-semibold">{idr(zone.transfer_fare)}</span>
      ),
    },
  ];

  return (
    <section className="border-t py-section lg:py-section-lg">
      <div className="shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading
            title={t(locale, {
              en: "Airport transfer at one fixed fare",
              id: "Jemput bandara dengan satu tarif tetap",
            })}
            lede={t(locale, {
              en: "Your driver waits in the arrivals hall with a name board. We follow your flight number, so a delay does not change the fare. The first 60 minutes of waiting are free, 120 on a delayed international flight.",
              id: "Sopir menunggu di ruang kedatangan dengan papan nama. Nomor penerbangan Anda kami pantau, jadi keterlambatan tidak mengubah tarif. Gratis tunggu 60 menit, atau 120 menit bila penerbangan internasional tertunda.",
            })}
          />

          <div className="mt-8">
            <Button asChild size="lg" className="h-12 px-6 text-[15px]">
              <Link href={href(locale, "/services/airport-transfer#book")}>
                {t(locale, { en: "Book a transfer", id: "Pesan jemputan" })}
              </Link>
            </Button>
          </div>
        </div>

        <div>
          <ResponsiveTable
            caption={t(locale, {
              en: "Airport transfer fares from Ngurah Rai by area",
              id: "Tarif antar-jemput bandara dari Ngurah Rai per area",
            })}
            columns={columns}
            rows={destinations}
            rowKey={(zone) => zone.id}
            footnote={t(locale, {
              en: "Fares are per vehicle, up to 7 passengers. Hiace and late-night arrivals are quoted separately.",
              id: "Tarif per kendaraan, sampai 7 penumpang. Hiace dan kedatangan larut malam dihitung terpisah.",
            })}
          />
        </div>
      </div>
    </section>
  );
}
