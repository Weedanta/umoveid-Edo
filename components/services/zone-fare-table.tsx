import { ResponsiveTable, type TableColumn } from "@/components/ui/responsive-table";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { DeliveryZone } from "@/lib/types";

/**
 * Zone fares from Ngurah Rai. PRD SV-02.
 *
 * Reads the same `delivery_zones` rows as the transfer form, so the
 * two can never show different fares.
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
  ];

  return (
    <ResponsiveTable
      caption={t(locale, {
        en: "Airport transfer fares by area",
        id: "Tarif antar-jemput bandara per area",
      })}
      columns={columns}
      rows={destinations}
      rowKey={(zone) => zone.id}
      footnote={t(locale, {
        en: "Up to 7 passengers with luggage. The Hiace carries 14 and is quoted per area on request.",
        id: "Maksimal 7 penumpang beserta bagasi. Hiace memuat 14 orang dan harganya dihitung per area bila diminta.",
      })}
    />
  );
}
