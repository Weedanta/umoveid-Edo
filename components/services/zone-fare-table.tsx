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
 * Four columns do not fit at 360px, so the table scrolls inside its own
 * container rather than pushing the page sideways.
 */
export function ZoneFareTable({
  locale,
  zones,
}: {
  locale: Locale;
  zones: DeliveryZone[];
}) {
  const destinations = zones.filter((zone) => zone.slug !== "ngurah-rai");

  return (
    <figure className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <caption className="sr-only">
            {t(locale, {
              en: "Airport transfer fares and rental delivery fees by area",
              id: "Tarif antar-jemput bandara dan biaya antar sewa per area",
            })}
          </caption>
          <thead>
            <tr className="border-b">
              <Th>{t(locale, { en: "Area", id: "Area" })}</Th>
              <Th align="right">{t(locale, { en: "Drive time", id: "Waktu tempuh" })}</Th>
              <Th align="right">
                {t(locale, { en: "Transfer fare", id: "Tarif antar-jemput" })}
              </Th>
              <Th align="right">
                {t(locale, { en: "Rental delivery", id: "Antar unit sewa" })}
              </Th>
            </tr>
          </thead>
          <tbody>
            {destinations.map((zone) => (
              <tr
                key={zone.id}
                className="hover:bg-secondary/60 border-b transition-colors last:border-0"
              >
                <th scope="row" className="px-5 py-4 text-left text-[15px] font-medium">
                  {locale === "id" ? zone.name_id : zone.name_en}
                </th>
                <td className="tnum text-muted-foreground px-5 py-4 text-right text-sm">
                  {zone.eta_minutes} {t(locale, { en: "min", id: "mnt" })}
                </td>
                <td className="tnum px-5 py-4 text-right font-semibold">
                  {idr(zone.transfer_fare)}
                </td>
                <td className="tnum text-muted-foreground px-5 py-4 text-right text-sm">
                  {zone.fee === 0
                    ? t(locale, { en: "Free", id: "Gratis" })
                    : idr(zone.fee)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <figcaption className="text-muted-foreground bg-secondary/40 space-y-1.5 px-5 py-4 text-xs leading-relaxed">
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
      </figcaption>
    </figure>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      scope="col"
      className={`text-muted-foreground px-5 py-4 text-[11px] font-semibold tracking-[0.14em] uppercase ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}
