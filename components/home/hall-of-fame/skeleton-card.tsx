/**
 * The unresolved version of a review.
 *
 * Every card on the wall exists twice, stacked: this placeholder
 * underneath and the real review on top, clipped to the right half of
 * the section. A card therefore arrives from the left as an anonymous
 * shape and resolves into a named guest the moment it crosses the
 * centre, which is the small story the section is telling.
 */
export function SkeletonCard() {
  return (
    <div aria-hidden className="hof-wrapper h-[132px] w-[320px] shrink-0">
      <div className="hof-inner border-border/60 bg-card/40 h-full w-full origin-center rounded-2xl border p-4 opacity-60 will-change-transform">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="bg-secondary size-8 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="bg-secondary h-2.5 w-20 rounded-full" />
              <div className="bg-secondary/60 h-2 w-14 rounded-full" />
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <div className="bg-secondary h-2 w-14 rounded-full" />
            <div className="bg-secondary/60 h-3.5 w-16 rounded-full" />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="bg-secondary h-2 w-full rounded-full" />
          <div className="bg-secondary/60 h-2 w-4/5 rounded-full" />
        </div>
      </div>
    </div>
  );
}
