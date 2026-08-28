"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap-setup";
import { cn } from "@/lib/utils";

type Direction = "up" | "down" | "left" | "right" | "none";

const OFFSET: Record<Direction, { x?: number; y?: number }> = {
  up: { y: 24 },
  down: { y: -24 },
  left: { x: 24 },
  right: { x: -24 },
  none: {},
};

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Which way the element travels in from. */
  from?: Direction;
  /** Seconds to wait after the trigger fires. */
  delay?: number;
  as?: ElementType;
  /** Fires earlier or later than the default 85% viewport line. */
  start?: string;
  /** Anchor target, for pages whose sections are linked to directly. */
  id?: string;
}

/**
 * Fades a block in once, when it crosses into view.
 *
 * The offset is deliberately small. Anything past about 30px stops
 * reading as a fade and starts reading as a slide, which on a long
 * marketing page turns into visual noise.
 */
export function Reveal({
  children,
  className,
  from = "up",
  delay = 0,
  as: Tag = "div",
  start = "top 85%",
  id,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(ref.current, { opacity: 1, x: 0, y: 0 });
        return;
      }

      gsap.fromTo(
        ref.current,
        { opacity: 0, ...OFFSET[from] },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.7,
          delay,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ref.current,
            start,
            toggleActions: "play none none reverse",
          },
        },
      );
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} data-reveal className={cn(className)}>
      {children}
    </Tag>
  );
}
