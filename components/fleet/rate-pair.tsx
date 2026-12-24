import { t, type Locale } from "@/lib/i18n";
import type { DailyRates } from "@/lib/pricing";
import { cn, idr } from "@/lib/utils";

/** Self-drive and with-driver prices, side by side as on the posters. */
export function RatePair({
  locale,
  rates,
  className,
  figureClassName,
}: {
  locale: Locale;
  rates: DailyRates;
  className?: string;
  figureClassName?: string;
}) {
  const rows = [
    {
      label: { en: "Self-drive, 24 hours", id: "Lepas kunci, 24 jam" },
      price: rates.selfDrive,
    },
    {
      label: { en: "With driver, 12 hours", id: "Dengan sopir, 12 jam" },
      price: rates.withDriver,
    },
  ].filter((row) => row.price !== null);

  return (
    <dl className={cn("flex flex-wrap gap-x-8 gap-y-3", className)}>
      {rows.map((row) => (
        <div key={row.label.en}>
          <dt className="text-muted-foreground text-sm">{t(locale, row.label)}</dt>
          <dd className={cn("tnum mt-0.5 text-xl font-bold", figureClassName)}>
            {idr(row.price ?? 0)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
