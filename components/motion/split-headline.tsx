"use client";

import { useRef, type ElementType } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/components/motion/gsap-setup";
import { cn } from "@/lib/utils";

interface SplitHeadlineProps {
  text: string;
  className?: string;
  as?: ElementType;
  delay?: number;
  /** Play on mount instead of waiting for scroll. Use for the hero. */
  immediate?: boolean;
}

/**
 * Reveals a headline one line at a time from behind a mask.
 *
 * Splitting by line rather than by character matters here: a per-character
 * animation on a seven-word headline creates fifty elements and reads as
 * a gimmick. Lines rising out of a mask reads as film titling, which is
 * the register this brand wants.
 *
 * autoSplit is what makes the line count honest. Measuring before the
 * webfont has loaded gave a display headline one word per line, which
 * on a full height hero pushed the search widget below the fold.
 * SplitText now re-measures once fonts settle and again on resize, and
 * the tween is created inside onSplit so it is rebuilt with the new
 * lines rather than left pointing at dead elements.
 */
export function SplitHeadline({
  text,
  className,
  as: Tag = "h1",
  delay = 0,
  immediate = false,
}: SplitHeadlineProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      if (prefersReducedMotion()) {
        gsap.set(el, { opacity: 1 });
        return;
      }

      const split = SplitText.create(el, {
        type: "lines",
        linesClass: "split-line",
        mask: "lines",
        autoSplit: true,
        onSplit: (self) => {
          gsap.set(el, { opacity: 1 });

          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.09,
            delay,
            ...(immediate
              ? {}
              : {
                  scrollTrigger: { trigger: el, start: "top 85%" },
                }),
          });
        },
      });

      return () => split.revert();
    },
    { scope: ref, dependencies: [text] },
  );

  return (
    <Tag ref={ref} className={cn("opacity-0", className)}>
      {text}
    </Tag>
  );
}
