import { ReviewCard } from "@/components/home/hall-of-fame/review-card";
import { SkeletonCard } from "@/components/home/hall-of-fame/skeleton-card";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/lib/types";

type Row = "row-top" | "row-middle" | "row-bottom";

/** Rows sit around the centre line: card height 168px plus a 20px gap. */
const TOP: Record<Row, string> = {
  "row-top": "top-[calc(50%-272px)]",
  "row-middle": "top-[calc(50%-84px)]",
  "row-bottom": "top-[calc(50%+104px)]",
};

/**
 * One track of the wall.
 *
 * Two layers occupy exactly the same space. Underneath, an endless run
 * of placeholders. On top, the same run again as real reviews, clipped
 * so only the right half of the section shows it. The animation hook
 * moves both layers in lockstep. The clip edge is never seen: the green
 * FunnelBeam covers it, so a card goes in grey and comes out named.
 *
 * The vertical inset on the clip is generous because the bow lifts
 * cards well outside the row's own box near the edges of the frame.
 */
export function MarqueeRow({
  row,
  items,
  locale,
  reversed = false,
}: {
  row: Row;
  items: Testimonial[];
  locale: Locale;
  reversed?: boolean;
}) {
  const list = reversed ? [...items].reverse() : items;

  return (
    <div className={cn("absolute left-0 w-full", row, TOP[row])}>
      <div className="relative flex h-[168px] w-full">
        <div className="absolute inset-0 z-10 flex">
          <Run>
            {list.map((item) => (
              <SkeletonCard key={`s-${item.id}`} />
            ))}
          </Run>
          <Run>
            {list.map((item) => (
              <SkeletonCard key={`s2-${item.id}`} />
            ))}
          </Run>
        </div>

        <div
          className="absolute inset-0 z-20 flex"
          style={{ clipPath: "inset(-260px 0 -260px 50%)" }}
        >
          <Run>
            {list.map((item) => (
              <ReviewCard key={`r-${item.id}`} item={item} locale={locale} />
            ))}
          </Run>
          <Run>
            {list.map((item) => (
              <ReviewCard key={`r2-${item.id}`} item={item} locale={locale} />
            ))}
          </Run>
        </div>
      </div>
    </div>
  );
}

/** One full pass of the card list. Two of these make the loop seamless. */
function Run({ children }: { children: React.ReactNode }) {
  return (
    <div className="marquee-content flex min-w-full shrink-0 items-center gap-5 pr-5">
      {children}
    </div>
  );
}
