import {
  Armchair, Briefcase, Cog, Fuel, Users, CalendarDays, KeyRound, ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { featureName } from "@/lib/content/features";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";
import type { Vehicle } from "@/lib/types";

const FUEL: Record<Vehicle["fuel_type"], { en: string; id: string }> = {
  electric: { en: "Fully electric", id: "Listrik penuh" },
  hybrid: { en: "Hybrid", id: "Hibrida" },
  diesel: { en: "Diesel", id: "Diesel" },
  petrol: { en: "Petrol", id: "Bensin" },
};

/**
 * Specifications. PRD DU-02.
 *
 * Two blocks: hard numbers as a definition list, then the feature list
 * as chips. Splitting them stops the eight-item feature list from
 * burying the four numbers people actually compare between models.
 */
export function SpecTable({
  vehicle,
  locale,
}: {
  vehicle: Vehicle;
  locale: Locale;
}) {
  const rows = [
    {
      icon: <Users className="size-4" aria-hidden />,
      label: { en: "Passengers", id: "Penumpang" },
      value: `${vehicle.seats}`,
    },
    {
      icon: <Briefcase className="size-4" aria-hidden />,
      label: { en: "Large cases", id: "Koper besar" },
      value: `${vehicle.luggage}`,
    },
    {
      icon: <Fuel className="size-4" aria-hidden />,
      label: { en: "Drivetrain", id: "Penggerak" },
      value: t(locale, FUEL[vehicle.fuel_type]),
    },
    {
      icon: <Cog className="size-4" aria-hidden />,
      label: { en: "Transmission", id: "Transmisi" },
      value:
        vehicle.transmission === "automatic"
          ? t(locale, { en: "Automatic", id: "Otomatis" })
          : t(locale, { en: "Manual", id: "Manual" }),
    },
    {
      icon: <CalendarDays className="size-4" aria-hidden />,
      label: { en: "Minimum rental", id: "Minimal sewa" },
      value: `${vehicle.min_rental_days} ${t(locale, {
        en: vehicle.min_rental_days > 1 ? "days" : "day",
        id: "hari",
      })}`,
    },
    {
      icon: <KeyRound className="size-4" aria-hidden />,
      label: { en: "Self-drive", id: "Lepas kunci" },
      value: vehicle.self_drive_allowed
        ? t(locale, { en: "Available", id: "Tersedia" })
        : t(locale, { en: "With driver only", id: "Hanya dengan sopir" }),
    },
    {
      icon: <ShieldCheck className="size-4" aria-hidden />,
      label: { en: "Security deposit", id: "Deposit jaminan" },
      value: vehicle.self_drive_allowed
        ? idr(vehicle.security_deposit)
        : t(locale, { en: "Not required", id: "Tidak diperlukan" }),
    },
    {
      icon: <CalendarDays className="size-4" aria-hidden />,
      label: { en: "Model year", id: "Tahun" },
      value: `${vehicle.year}`,
    },
  ];

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border bg-border sm:grid-cols-4">
        {rows.map((row) => (
          <div key={row.label.en} className="bg-card p-4">
            <dt className="text-muted-foreground flex items-center gap-1.5 text-[13px] font-medium">
              <span className="text-primary">{row.icon}</span>
              {t(locale, row.label)}
            </dt>
            <dd className="tnum mt-2 text-[15px] font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Armchair className="text-primary size-4" aria-hidden />
          {t(locale, { en: "On board", id: "Di dalam kabin" })}
        </h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {vehicle.features.map((feature) => (
            <li key={feature}>
              <Badge variant="secondary" className="font-normal">
                {featureName(feature, locale)}
              </Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
