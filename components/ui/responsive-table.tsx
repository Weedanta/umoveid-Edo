import { cn } from "@/lib/utils";

export interface TableColumn<T> {
  key: string;
  header: React.ReactNode;
  align?: "left" | "right";
  /**
   * The identity column. It becomes the row header in the table and the
   * heading of the card on a phone. Exactly one column should carry it.
   */
  primary?: boolean;
  cell: (row: T) => React.ReactNode;
}

/**
 * A table that stops being a table on a phone.
 *
 * Every rate card on this site is four or five columns wide, which is
 * roughly 600px of content. The previous approach gave each one a
 * `min-w-[…]` and let it scroll inside its own container. That does keep
 * the page from moving sideways, but it also means the column a visitor
 * came for — the price — starts off screen, and nothing on the card says
 * it is there. A published rate nobody can read is the same as no
 * published rate, which is the opposite of what these tables are for.
 *
 * So below `md` each row becomes a card: the model or area as a heading,
 * every other column as a label and a figure beneath it. Nothing is
 * dropped and nothing scrolls. From `md` up the real table comes back,
 * because scanning one price column down twelve models is exactly what a
 * table is good at and a stack of cards is bad at.
 *
 * Columns are declared once and rendered twice rather than written out
 * twice, so the two layouts cannot drift apart.
 */
export function ResponsiveTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  footnote,
  className,
}: {
  /** Describes the table for a screen reader. Never shown. */
  caption: string;
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  footnote?: React.ReactNode;
  className?: string;
}) {
  const primary = columns.find((col) => col.primary) ?? columns[0];
  const rest = columns.filter((col) => col !== primary);

  return (
    <figure className={cn("card m-0 overflow-hidden", className)}>
      {/* --- phones: one card per row --- */}
      <ul aria-label={caption} className="divide-y md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="p-4">
            <div className="text-[15px] font-semibold">{primary.cell(row)}</div>

            <dl className="mt-3 space-y-2">
              {rest.map((col) => (
                <div
                  key={col.key}
                  className="flex items-baseline justify-between gap-4"
                >
                  <dt className="text-muted-foreground shrink-0 text-[11px] font-semibold tracking-[0.12em] uppercase">
                    {col.header}
                  </dt>
                  <dd className="tnum min-w-0 text-right text-sm">
                    {col.cell(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {/* --- tablet and up: the real thing --- */}
      <table className="hidden w-full md:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "text-muted-foreground px-5 py-4 text-[11px] font-semibold tracking-[0.14em] uppercase",
                  col.align === "right" ? "text-right" : "text-left",
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="hover:bg-secondary/60 border-b transition-colors last:border-0"
            >
              {columns.map((col) =>
                col === primary ? (
                  <th
                    key={col.key}
                    scope="row"
                    className="px-5 py-4 text-left text-[15px] font-semibold"
                  >
                    {col.cell(row)}
                  </th>
                ) : (
                  <td
                    key={col.key}
                    className={cn(
                      "tnum px-5 py-4 text-sm",
                      col.align === "right" ? "text-right" : "text-left",
                    )}
                  >
                    {col.cell(row)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {footnote ? (
        <figcaption className="text-muted-foreground bg-secondary/40 space-y-1.5 border-t px-4 py-4 text-xs leading-relaxed md:px-5">
          {footnote}
        </figcaption>
      ) : null}
    </figure>
  );
}
