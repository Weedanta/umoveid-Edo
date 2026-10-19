import Image from "next/image";
import { Parallax } from "@/components/motion/parallax";

/**
 * The photograph as the hero background with cinematic depth blur.
 *
 * Layers:
 * 1. Parallax photograph with subtle blur and scale to prevent edge bleed.
 * 2. Dark radial vignette for frame definition and edge contrast.
 * 3. Ambient emerald spotlight halo positioned at center behind the search dock.
 * 4. Subtle floor gradient for bottom transition.
 */
export function HeroPanel({ image }: { image: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Parallax speed={8} className="absolute inset-0">
        {/* 2px, not 6. The page sells "Real fleet" and the only car on
            it was sanded down to an unreadable smudge. Enough softness
            to keep the headline legible over it, not enough to hide
            what the car is. */}
        <div className="hero-settle absolute -inset-6 blur-[2px]">
          <Image
            src={image}
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-[58%_44%]"
          />
        </div>
      </Parallax>

      {/* Dark vignette overlay for frame contrast */}
      {/* Lifted from 0.40/0.85 to 0.22/0.70. The old ramp was doing the
          legibility work on its own and taking the photograph with it;
          the headline already carries its own text-shadow. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,rgba(8,9,10,0.22)_0%,rgba(8,9,10,0.7)_100%)]" />

      {/* Ambient center spotlight halo behind the dock */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_50%,rgba(0,214,143,0.15),transparent_70%)]" />

      {/* Subtle floor gradient for bottom contrast */}
      <div className="from-ink-950 via-ink-950/40 absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t to-transparent" />
    </div>
  );
}
