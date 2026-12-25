import Image from "next/image";

/**
 * What the funnel narrows onto.
 *
 * Without something at the waist the pinch has no reason to exist and
 * the beam looks like a gradient someone forgot to delete. The mark
 * gives the convergence a subject: cards go in grey on the left of it
 * and come out as named guests on the right.
 *
 * Kept as a dark tile with a hairline rather than a filled green chip:
 * the artwork is silver and teal, so green behind it would swallow the
 * teal half of the logo.
 */
export function BrandNode() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
    >
      <div className="bg-ink-900/95 border-brand-500/40 ring-ink-950/70 relative flex h-12 items-center rounded-2xl border px-3.5 ring-8 sm:h-16 sm:px-5 backdrop-blur-sm">
        <Image
          src="/brand/umove-mark.webp"
          alt=""
          width={480}
          height={158}
          sizes="120px"
          className="block h-5 w-auto object-contain sm:h-7"
        />
      </div>
    </div>
  );
}
