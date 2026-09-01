import { ResponsiveTable, type TableColumn } from "@/components/ui/responsive-table";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { DeliveryZone } from "@/lib/types";

/**
 * Zone fares from Ngurah Rai. PRD SV-02.
 *
 * Both money columns come from the same `delivery_zones` rows the
 * booking engine prices against, so the table cannot drift away from
 * what a customer is actually charged at checkout.
 *
 * Four columns do not fit at 360px, so each area becomes its own card
 * below `md`. See `ResponsiveTable`.
 */
export function ZoneFareTable({
  locale,
  zones,
}: {
  locale: Locale;
  zones: DeliveryZone[];
}) {
  const destinations = zones.filter((zone) => zone.slug !== "ngurah-rai");

  const columns: TableColumn<DeliveryZone>[] = [
    {
      key: "area",
      primary: true,
      header: t(locale, { en: "Area", id: "Area" }),
      cell: (zone) => (locale === "id" ? zone.name_id : zone.name_en),
    },
    {
      key: "eta",
      align: "right",
      header: t(locale, { en: "Drive time", id: "Waktu tempuh" }),
      cell: (zone) => (
        <span className="text-muted-foreground">
          {zone.eta_minutes} {t(locale, { en: "min", id: "mnt" })}
        </span>
      ),
    },
    {
      key: "transfer",
      align: "right",
      header: t(locale, { en: "Transfer fare", id: "Tarif antar-jemput" }),
      cell: (zone) => (
        <span className="font-semibold">{idr(zone.transfer_fare)}</span>
      ),
    },
    {
      key: "delivery",
      align: "right",
      header: t(locale, { en: "Rental delivery", id: "Antar unit sewa" }),
      cell: (zone) => (
        <span className="text-muted-foreground">
          {zone.fee === 0 ? t(locale, { en: "Free", id: "Gratis" }) : idr(zone.fee)}
        </span>
      ),
    },
  ];

  return (
    <ResponsiveTable
      caption={t(locale, {
        en: "Airport transfer fares and rental delivery fees by area",
        id: "Tarif antar-jemput bandara dan biaya antar sewa per area",
      })}
      columns={columns}
      rows={destinations}
      rowKey={(zone) => zone.id}
      footnote={
        <>
          <p>
            {t(locale, {
              en: "Transfer fares are per vehicle for up to 7 passengers with luggage. The Hiace carries 14 and is quoted per zone on request.",
              id: "Tarif antar-jemput berlaku per kendaraan untuk maksimal 7 penumpang beserta bagasi. Hiace memuat 14 orang dan dihitung per zona bila diminta.",
            })}
          </p>
          <p>
            {t(locale, {
              en: "Rental delivery is the fee to bring a hire car to that area and collect it again. It is added to your quote automatically once you choose the zone.",
              id: "Antar unit sewa adalah biaya mengantar mobil sewaan ke area itu dan menjemputnya kembali. Biaya ini otomatis masuk ke penawaran begitu Anda memilih zona.",
            })}
          </p>
        </>
      }
    />
  );
}
