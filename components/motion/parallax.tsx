"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap-setup";
import { cn } from "@/lib/utils";

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  /** Percentage of its own height the layer drifts across the scroll. */
  speed?: number;
}

/**
 * Drifts a decorative layer against the scroll.
 *
 * Only ever wrap imagery or ambient light with this. Parallaxing body
 * copy hurts reading and is a common trigger for motion sickness, so
 * text stays pinned to the document flow.
 *
 * The wrapper clips its own overflow so a drifting child cannot bleed
 * into the section above or below.
 */
export function Parallax({ children, className, speed = 12 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        inner.current,
        { yPercent: -speed / 2 },
        {
          yPercent: speed / 2,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: ref, dependencies: [speed] },
  );

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      {/* Positioned, because a next/image with `fill` measures itself
          against its nearest positioned ancestor and silently falls back
          to the viewport when there is not one. */}
      <div ref={inner} className="relative h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
