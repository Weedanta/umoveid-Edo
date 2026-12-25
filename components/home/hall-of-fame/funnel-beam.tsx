/**
 * The green gate the reviews pass through.
 *
 * It sits above the cards and is fully opaque, so a placeholder coming
 * from the left disappears under the left curve and only comes back out
 * of the right curve as a finished review. The swap itself happens on
 * the centre line (see MarqueeRow), which this shape always covers.
 * Make any part of it see-through and that seam shows.
 *
 * Three fills of the same path. The first is the page ground and does
 * the hiding. The second is the green, which fades out toward the top
 * and bottom edges so the shape has no hard end. It stays strong between
 * 15% and 85% because that is where cards meet the curves. The third is
 * the light around the logo, kept in here so it never spills onto cards.
 *
 * The waist is kept to 5% of the width, narrower than the logo on it, so
 * a card turns from grey to finished over a short stretch. It only has
 * to be wide enough to cover the seam.
 */
const SHAPE =
  "M35,0 C44,14 47.5,32 47.5,50 C47.5,68 44,86 35,100 L65,100 C56,86 52.5,68 52.5,50 C52.5,32 56,14 65,0 Z";

export function FunnelBeam() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-[25] h-full w-full"
    >
      <defs>
        <linearGradient id="hof-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity="0" />
          <stop offset="15%" stopColor="var(--color-brand-500)" stopOpacity="0.2" />
          <stop offset="50%" stopColor="var(--color-brand-500)" stopOpacity="0.42" />
          <stop offset="85%" stopColor="var(--color-brand-500)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hof-glow" cx="0.5" cy="0.5" r="0.32">
          <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path d={SHAPE} fill="var(--background)" />
      <path d={SHAPE} fill="url(#hof-beam)" />
      <path d={SHAPE} fill="url(#hof-glow)" />
    </svg>
  );
}
