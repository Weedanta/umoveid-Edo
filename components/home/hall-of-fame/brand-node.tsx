import Image from "next/image";

/**
 * What the funnel narrows onto.
 *
 * Without something at the waist the pinch has no reason to exist and
 * the beam looks like a gradient someone forgot to delete. The mark
 * gives the convergence a subject, and because it sits on the centre
 * line it is also the point where a card stops being a grey placeholder
 * and becomes a named guest.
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
      {/* The bloom reads as light escaping the waist. It is what lifts
          the tile off the cards passing behind it. */}
      <div
        className="absolute top-1/2 left-1/2 size-56 -translate-x-1/2 sm:size-80 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklab, var(--color-brand-500) 34%, transparent), transparent)",
        }}
      />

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
