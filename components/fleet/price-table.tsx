import { Check, X } from "lucide-react";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/ui/responsive-table";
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

  const columns: TableColumn<ServiceType>[] = [
    {
      key: "service",
      primary: true,
      header: t(locale, { en: "Service", id: "Layanan" }),
      cell: (service) => SERVICE_LABELS[service][locale],
    },
    ...COLUMNS.map((unit) => ({
      key: unit,
      align: "right" as const,
      header: t(locale, DURATION_LABEL[unit]),
      cell: (service: ServiceType) => {
        const price = priceFor(service, unit);
        return price ? (
          <span className="text-[15px] font-semibold">{idr(price)}</span>
        ) : (
          <span className="text-muted-foreground">
            {t(locale, { en: "Ask us", id: "Tanyakan" })}
          </span>
        );
      },
    })),
  ];

  return (
    <div className="flex flex-col gap-8">
      <ResponsiveTable
        caption={t(locale, {
          en: `Published rates for the ${vehicle.brand} ${vehicle.model}`,
          id: `Tarif resmi untuk ${vehicle.brand} ${vehicle.model}`,
        })}
        columns={columns}
        rows={services}
        rowKey={(service) => service}
        footnote={t(locale, {
          en: "A driver day runs twelve hours. Beyond that, overtime is Rp 125.000 per hour and is agreed before the trip starts, never added afterwards.",
          id: "Satu hari kerja sopir adalah dua belas jam. Di atas itu, lembur Rp 125.000 per jam dan disepakati sebelum perjalanan dimulai, tidak pernah ditambahkan belakangan.",
        })}
      />

      {services.map((service) => (
        <section key={service}>
          <h3 className="text-title mb-4">{SERVICE_LABELS[service][locale]}</h3>
          <InclusionLists
            locale={locale}
            withDriver={service === "with_driver"}
            vehicle={vehicle}
          />
        </section>
      ))}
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
      <h4 className="text-[15px] font-semibold">{title}</h4>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[15px] leading-relaxed">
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
