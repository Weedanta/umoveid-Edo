import { Check, X } from "lucide-react";
import { SERVICE_LABELS } from "@/lib/pricing";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { DurationUnit, PricingRule, ServiceType, Vehicle } from "@/lib/types";

const DURATION_LABEL: Record<DurationUnit, { en: string; id: string }> = {
  hourly: { en: "Hourly", id: "Per jam" },
  half_day: { en: "Half day", id: "Setengah hari" },
  daily: { en: "Daily", id: "Harian" },
  weekly: { en: "Weekly", id: "Mingguan" },
  monthly: { en: "Monthly", id: "Bulanan" },
};

const COLUMNS: DurationUnit[] = ["daily", "weekly", "monthly"];

/**
 * Published rate card. PRD DU-03 and DU-04.
 *
 * Both halves matter equally. The table answers "how much", and the
 * inclusion list answers "what am I going to be billed for later",
 * which is the question that actually decides between operators.
 */
export function PriceTable({
  vehicle,
  rules,
  locale,
}: {
  vehicle: Vehicle;
  rules: PricingRule[];
  locale: Locale;
}) {
  const services = Array.from(
    new Set(rules.map((r) => r.service_type)),
  ) as ServiceType[];

  const priceFor = (service: ServiceType, unit: DurationUnit) =>
    rules.find((r) => r.service_type === service && r.duration_unit === unit)?.price;

  const withDriver = services.includes("with_driver");

  return (
    <div className="space-y-8">
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <caption className="sr-only">
              {t(locale, {
                en: `Published rates for the ${vehicle.brand} ${vehicle.model}`,
                id: `Tarif resmi untuk ${vehicle.brand} ${vehicle.model}`,
              })}
            </caption>
            <thead>
              <tr className="border-b">
                <th className="text-muted-foreground px-5 py-4 text-left text-[11px] font-semibold tracking-[0.14em] uppercase">
                  {t(locale, { en: "Service", id: "Layanan" })}
                </th>
                {COLUMNS.map((unit) => (
                  <th
                    key={unit}
                    className="text-muted-foreground px-5 py-4 text-right text-[11px] font-semibold tracking-[0.14em] uppercase"
                  >
                    {t(locale, DURATION_LABEL[unit])}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service} className="border-b last:border-0">
                  <th
                    scope="row"
                    className="px-5 py-4 text-left text-[15px] font-medium"
                  >
                    {SERVICE_LABELS[service][locale]}
                  </th>
                  {COLUMNS.map((unit) => {
                    const price = priceFor(service, unit);
                    return (
                      <td
                        key={unit}
                        className="tnum px-5 py-4 text-right text-[15px] font-semibold"
                      >
                        {price ? (
                          idr(price)
                        ) : (
                          <span className="text-muted-foreground font-normal">
                            &ndash;
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-muted-foreground bg-secondary/40 px-5 py-3.5 text-xs">
          {t(locale, {
            en: "A driver day runs twelve hours. Beyond that, overtime is Rp 125.000 per hour and is agreed before the trip starts, never added afterwards.",
            id: "Satu hari kerja sopir adalah dua belas jam. Di atas itu, lembur Rp 125.000 per jam dan disepakati sebelum perjalanan dimulai, tidak pernah ditambahkan belakangan.",
          })}
        </p>
      </div>

      <InclusionLists locale={locale} withDriver={withDriver} vehicle={vehicle} />
    </div>
  );
}

function InclusionLists({
  locale,
  withDriver,
  vehicle,
}: {
  locale: Locale;
  withDriver: boolean;
  vehicle: Vehicle;
}) {
  const included = withDriver
    ? [
        { en: "Professional driver, English speaking", id: "Sopir profesional, berbahasa Inggris" },
        { en: "Fuel for the full itinerary", id: "BBM untuk seluruh rencana perjalanan" },
        { en: "Tolls and parking", id: "Tol dan parkir" },
        { en: "Driver meals and accommodation", id: "Makan dan akomodasi sopir" },
        { en: "Comprehensive vehicle insurance", id: "Asuransi kendaraan komprehensif" },
        { en: "Bottled water on board", id: "Air minum di dalam mobil" },
      ]
    : [
        { en: "Comprehensive vehicle insurance", id: "Asuransi kendaraan komprehensif" },
        { en: "Full fuel tank at handover", id: "Tangki BBM penuh saat serah terima" },
        { en: "Roadside assistance across Bali", id: "Bantuan darurat di seluruh Bali" },
        { en: "Delivery within Kuta and Seminyak", id: "Antar di area Kuta dan Seminyak" },
      ];

  const excluded = withDriver
    ? [
        { en: "Overtime past twelve hours", id: "Lembur di atas dua belas jam" },
        { en: "Entrance tickets and activities", id: "Tiket masuk dan aktivitas" },
        { en: "Ferry crossings off the island", id: "Penyeberangan feri keluar pulau" },
        { en: "Driver gratuity, entirely optional", id: "Tip sopir, sepenuhnya opsional" },
      ]
    : [
        { en: "Fuel used during the rental", id: "BBM yang terpakai selama sewa" },
        { en: "Tolls, parking and traffic fines", id: "Tol, parkir, dan denda tilang" },
        {
          en: `Security deposit of ${idr(vehicle.security_deposit)}, refunded on return`,
          id: `Deposit jaminan ${idr(vehicle.security_deposit)}, dikembalikan saat pengembalian`,
        },
        { en: "Insurance excess on any damage", id: "Own risk asuransi bila ada kerusakan" },
      ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ListCard
        tone="in"
        title={t(locale, { en: "Included in the rate", id: "Termasuk dalam tarif" })}
        items={included.map((item) => t(locale, item))}
      />
      <ListCard
        tone="out"
        title={t(locale, { en: "Not included", id: "Tidak termasuk" })}
        items={excluded.map((item) => t(locale, item))}
      />
    </div>
  );
}

function ListCard({
  tone,
  title,
  items,
}: {
  tone: "in" | "out";
  title: string;
  items: string[];
}) {
  const Icon = tone === "in" ? Check : X;
  return (
    <div className="card p-6">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed">
            <Icon
              aria-hidden
              className={
                tone === "in"
                  ? "text-primary mt-0.5 size-4 shrink-0"
                  : "text-muted-foreground mt-0.5 size-4 shrink-0"
              }
            />
            <span className={tone === "in" ? "" : "text-muted-foreground"}>
              {item}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
