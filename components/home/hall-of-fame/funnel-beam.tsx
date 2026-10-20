/**
 * The funnel the reviews pour through.
 *
 * Read top to bottom, not left to right. It opens wide under the
 * headline, narrows to a waist at the exact centre of the canvas where
 * the brand node sits, then opens out again toward the foot of the
 * section. That is the sentence the section is making: sixty separate
 * verdicts, one operator.
 *
 * The previous version pinched horizontally, which laid a hard wedge of
 * green across the middle of the wall and read as a stray shape rather
 * than as a funnel.
 *
 * The 18rem of extra height is not arbitrary. It overhangs the canvas
 * by 9rem at each end, so the 50% stop of the gradient and the waist of
 * the path both land on the canvas centre line, which is where the
 * brand node is. Change one and the other has to follow.
 *
 * The height is written out rather than left to `bottom`. An svg with a
 * viewBox is a replaced element with an intrinsic ratio, so a top and a
 * bottom offset do not stretch it: it takes its viewBox ratio instead
 * and quietly lands the waist a few hundred pixels low.
 *
 * Held back on a phone. The shape keeps its proportions at every width,
 * so on a 375px screen the same taper covers 150px and sits behind a
 * single column of cards, where it reads as a green band rather than as
 * a funnel. At 70% it goes back to being ground.
 *
 * Pure gradient fill, no blur filter, so it costs nothing to composite
 * while seventy cards move over it.
 */
export function FunnelBeam() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -top-36 left-0 -z-10 h-[calc(100%+18rem)] w-full opacity-70 sm:opacity-100"
    >
      <defs>
        {/* Carries real colour the whole length, so the wide flares are
            part of the shape rather than empty air, and goes to nothing
            at both ends so the straight edges that close the path at
            y=0 and y=1000 never show as a line. */}
        <linearGradient id="hof-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity="0" />
          <stop offset="10%" stopColor="var(--color-brand-500)" stopOpacity="0.08" />
          <stop offset="26%" stopColor="var(--color-brand-500)" stopOpacity="0.16" />
          <stop offset="42%" stopColor="var(--color-brand-400)" stopOpacity="0.25" />
          <stop offset="50%" stopColor="var(--color-brand-400)" stopOpacity="0.34" />
          <stop offset="58%" stopColor="var(--color-brand-400)" stopOpacity="0.25" />
          <stop offset="74%" stopColor="var(--color-brand-500)" stopOpacity="0.16" />
          <stop offset="90%" stopColor="var(--color-brand-500)" stopOpacity="0.08" />
          <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Each side leaves the top edge almost flat, then turns down and
          arrives at the waist vertical, which is what makes it read as
          a trumpet rather than as a triangle. */}
      <path
        d="M20,0
           C240,60 455,190 455,500
           C455,810 240,940 20,1000
           L980,1000
           C760,940 545,810 545,500
           C545,190 760,60 980,0
           Z"
        fill="url(#hof-beam)"
      />
    </svg>
  );
}
