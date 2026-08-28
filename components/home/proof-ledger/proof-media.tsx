import Image from "next/image";
import { cn } from "@/lib/utils";
import { proofPoints } from "@/components/home/proof-ledger/promises";
import { t, type Locale } from "@/lib/i18n";

/**
 * The sticky photograph beside the ledger, desktop only.
 *
 * All six frames are stacked and cross faded rather than swapped, so
 * the panel never flashes empty between rows. Under it runs a hairline
 * that fills as the visitor moves down the list, which is the only
 * progress indicator the section needs.
 *
 * On phones this whole column is dropped. A sticky panel needs a second
 * column to be sticky against, and six lazy frames is not a reasonable
 * thing to send down a mobile connection to decorate a text list.
 */
export function ProofMedia({
  activeIndex,
  locale,
}: {
  activeIndex: number;
  locale: Locale;
}) {
  const progress = ((activeIndex + 1) / proofPoints.length) * 100;

  return (
    <div className="sticky top-28">
      <div className="border-ink-700 rounded-card relative aspect-[4/5] overflow-hidden border">
        {proofPoints.map((point, index) => (
          <Image
            key={point.id}
            src={point.photo}
            alt={t(locale, point.alt)}
            fill
            sizes="(min-width: 1280px) 30vw, 34vw"
            className={cn(
              "object-cover transition-opacity duration-700 ease-out",
              index === activeIndex ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        <div className="from-ink-950/60 absolute inset-0 bg-linear-to-t to-transparent to-45%" />
      </div>

      <div className="mt-5 flex items-center gap-4">
        <span className="text-fg-faint font-mono text-[11px] tabular-nums">
          {String(activeIndex + 1).padStart(2, "0")} / {proofPoints.length}
        </span>
        <span className="bg-ink-700 h-px flex-1 overflow-hidden">
          <span
            className="bg-primary block h-px transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </span>
      </div>
    </div>
  );
}
