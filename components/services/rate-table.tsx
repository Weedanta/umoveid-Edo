import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";
import { idr } from "@/lib/utils";

export interface RateRow {
  slug: string;
  name: string;
  /** Seat count and category, already localised by the caller. */
  meta: string;
  selfDrive: number | null;
  withDriver: number | null;
  deposit: number;
}

const PERIOD = {
  daily: { en: "per day", id: "per hari" },
  weekly: { en: "per week", id: "per minggu" },
  monthly: { en: "per month", id: "per bulan" },
} as const;

/**
 * The published rate card, straight from `pricing_rules`.
 *
 * PRD 1.3 has U-Move already promising transparent pricing in their own
 * brand material, so a service page that describes a service without
 * printing its price would contradict the brand before a visitor even
 * reaches the fleet.
 *
 * Five columns cannot fit a phone, so the table scrolls inside its own
 * wrapper and the model name column stays first, which is the one a
 * reader scans against.
 */
export function RateTable({
  locale,
  rows,
  unit,
  footnote,
}: {
  locale: Locale;
  rows: RateRow[];
  unit: keyof typeof PERIOD;
  footnote?: string;
}) {
  const period = t(locale, PERIOD[unit]);

  return (
    <figure className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <caption className="sr-only">
            {t(locale, {
              en: `Published rates ${period} by model`,
              id: `Tarif terbuka ${period} per model`,
            })}
          </caption>
          <thead>
            <tr className="border-b">
              <Th>{t(locale, { en: "Model", id: "Model" })}</Th>
              <Th align="right">
                {t(locale, { en: "Self-drive", id: "Lepas kunci" })}
              </Th>
              <Th align="right">
                {t(locale, { en: "With driver", id: "Dengan sopir" })}
              </Th>
              <Th align="right">{t(locale, { en: "Deposit", id: "Deposit" })}</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.slug}
                className="hover:bg-secondary/60 border-b transition-colors last:border-0"
              >
                <th scope="row" className="px-5 py-4 text-left">
                  <Link
                    href={row.slug}
                    className="hover:text-primary text-[15px] font-semibold transition-colors"
                  >
                    {row.name}
                  </Link>
                  <span className="text-muted-foreground mt-1 block text-xs font-normal">
                    {row.meta}
                  </span>
                </th>
                <td className="tnum px-5 py-4 text-right text-sm">
                  {row.selfDrive === null ? (
                    <span className="text-muted-foreground">
                      {t(locale, { en: "Not offered", id: "Tidak tersedia" })}
                    </span>
                  ) : (
                    idr(row.selfDrive)
                  )}
                </td>
                <td className="tnum px-5 py-4 text-right text-sm font-semibold">
                  {row.withDriver === null ? (
                    <span className="text-muted-foreground font-normal">
                      {t(locale, { en: "Not offered", id: "Tidak tersedia" })}
                    </span>
                  ) : (
                    idr(row.withDriver)
                  )}
                </td>
                <td className="tnum text-muted-foreground px-5 py-4 text-right text-sm">
                  {row.deposit === 0
                    ? t(locale, { en: "None", id: "Tidak ada" })
                    : idr(row.deposit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <figcaption className="text-muted-foreground bg-secondary/40 px-5 py-4 text-xs leading-relaxed">
        {footnote ??
          t(locale, {
            en: `All figures are ${period}, in rupiah. The deposit applies to self-drive hire only and is refunded in full when the car comes back as it left.`,
            id: `Semua angka adalah ${period}, dalam rupiah. Deposit hanya berlaku untuk lepas kunci dan dikembalikan penuh saat mobil kembali seperti kondisi awal.`,
          })}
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
