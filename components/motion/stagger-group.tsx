"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap-setup";
import { cn } from "@/lib/utils";

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  /** Seconds between each child. Keep small on long lists. */
  each?: number;
  /** Where the wave starts. "center" suits bento grids. */
  from?: "start" | "center" | "end";
  /** Selector for the items. Defaults to direct children. */
  selector?: string;
}

/**
 * Reveals a grid or list one item at a time.
 *
 * Targets are read from the DOM by selector rather than by React index,
 * so a re-render that reorders children cannot break the animation.
 */
export function StaggerGroup({
  children,
  className,
  each = 0.07,
  from = "start",
  selector = ":scope > *",
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const items = ref.current?.querySelectorAll(selector);
      if (!items?.length) return;

      if (prefersReducedMotion()) {
        gsap.set(items, { opacity: 1, y: 0, scale: 1 });
        return;
      }

      gsap.fromTo(
        items,
        { opacity: 0, y: 20, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "power3.out",
          stagger: { each, from, grid: "auto" },
          scrollTrigger: {
            trigger: ref.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        },
      );
    },
    { scope: ref, dependencies: [selector, each, from] },
  );

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
