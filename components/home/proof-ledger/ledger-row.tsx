import { cn } from "@/lib/utils";

interface LedgerRowProps {
  /** Already formatted as 01, 02 and so on. */
  number: string;
  title: string;
  body: string;
  metric: string;
  /** The row the sticky photo panel is currently showing. */
  active: boolean;
  onEnter: () => void;
}

/**
 * One entry in the proof ledger.
 *
 * A row rather than a card. Cards gave all six promises the same visual
 * weight and forced the type down to fit a tile, which is what made the
 * old bento read as filler. Here the only structure is a hairline above
 * each row, and the promise is allowed to be as large as a promise.
 *
 * Inactive rows are muted rather than hidden, so the whole list stays
 * readable to someone who never scrolls slowly enough to trigger it.
 */
export function LedgerRow({
  number,
  title,
  body,
  metric,
  active,
  onEnter,
}: LedgerRowProps) {
  return (
    <article
      data-reveal
      onMouseEnter={onEnter}
      className={cn(
        "border-ink-700 grid grid-cols-[2.5rem_1fr] items-start border-t py-8",
        "lg:grid-cols-[3.5rem_1fr_11rem] lg:py-11",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pt-2 font-mono text-xs tabular-nums transition-colors duration-300",
          active ? "text-primary" : "text-fg-faint",
        )}
      >
        {number}
      </span>

      <div>
        <h3
          className={cn(
            "text-row font-display transition-colors duration-300",
            active ? "text-fg" : "text-fg-muted",
          )}
        >
          {title}
        </h3>
        <p className="text-fg-muted text-body mt-3.5 max-w-[54ch]">{body}</p>
      </div>

      <p className="col-start-2 mt-5 lg:col-start-3 lg:mt-2.5 lg:text-right">
        <span
          className={cn(
            "rounded-chip inline-flex border px-3 py-1.5 font-mono text-[11px]",
            "tracking-wider uppercase transition-colors duration-300",
            active
              ? "border-primary/40 text-primary"
              : "border-ink-700 text-fg-faint",
          )}
        >
          {metric}
        </span>
      </p>
    </article>
  );
}
