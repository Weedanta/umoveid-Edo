/**
 * The hourglass the cards pass through.
 *
 * Not decoration: it draws the shape the motion is already making, so
 * the pinch at the centre of the wall reads as deliberate rather than
 * as a layout accident. Pure SVG gradient, no blur filter, so it costs
 * nothing to composite while seventy cards are moving over it.
 */
export function FunnelBeam() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    >
      <defs>
        <radialGradient id="hof-beam" cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity="0.26" />
          <stop offset="45%" stopColor="var(--color-brand-500)" stopOpacity="0.09" />
          <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Wide at both ends, pinched to a waist in the middle. */}
      <path
        d="M60,0 L940,0 L530,470 L530,530 L940,1000 L60,1000 L470,530 L470,470 Z"
        fill="url(#hof-beam)"
      />
    </svg>
  );
}
