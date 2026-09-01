import Link from "next/link";
import { ResponsiveTable, type TableColumn } from "@/components/ui/responsive-table";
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
 * Four columns cannot fit a phone, so below `md` each model becomes its
 * own card with all three figures stacked under the name. See
 * `ResponsiveTable`.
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

  const notOffered = (
    <span className="text-muted-foreground font-normal">
      {t(locale, { en: "Not offered", id: "Tidak tersedia" })}
    </span>
  );

  const columns: TableColumn<RateRow>[] = [
    {
      key: "model",
      primary: true,
      header: t(locale, { en: "Model", id: "Model" }),
      cell: (row) => (
        <>
          <Link
            href={row.slug}
            className="hover:text-primary transition-colors"
          >
            {row.name}
          </Link>
          <span className="text-muted-foreground mt-1 block text-xs font-normal">
            {row.meta}
          </span>
        </>
      ),
    },
    {
      key: "self-drive",
      align: "right",
      header: t(locale, { en: "Self-drive", id: "Lepas kunci" }),
      cell: (row) => (row.selfDrive === null ? notOffered : idr(row.selfDrive)),
    },
    {
      key: "with-driver",
      align: "right",
      header: t(locale, { en: "With driver", id: "Dengan sopir" }),
      cell: (row) =>
        row.withDriver === null ? (
          notOffered
        ) : (
          <span className="font-semibold">{idr(row.withDriver)}</span>
        ),
    },
    {
      key: "deposit",
      align: "right",
      header: t(locale, { en: "Deposit", id: "Deposit" }),
      cell: (row) => (
        <span className="text-muted-foreground">
          {row.deposit === 0
            ? t(locale, { en: "None", id: "Tidak ada" })
            : idr(row.deposit)}
        </span>
      ),
    },
  ];

  return (
    <ResponsiveTable
      caption={t(locale, {
        en: `Published rates ${period} by model`,
        id: `Tarif terbuka ${period} per model`,
      })}
      columns={columns}
      rows={rows}
      rowKey={(row) => row.slug}
      footnote={
        footnote ??
        t(locale, {
          en: `All figures are ${period}, in rupiah. The deposit applies to self-drive hire only and is refunded in full when the car comes back as it left.`,
          id: `Semua angka adalah ${period}, dalam rupiah. Deposit hanya berlaku untuk lepas kunci dan dikembalikan penuh saat mobil kembali seperti kondisi awal.`,
        })
      }
    />
  );
}
